(()=>{var rd=0,Oh=1,ad=2;var Ys=1,od=2,Fr=3,Es=0,xn=1,Bi=2,Qs=0,Or=1,ka=2,Bh=3,zh=4,ld=5;var Zs=100,cd=101,hd=102,ud=103,fd=104,dd=200,pd=201,md=202,gd=203,kh=204,Vh=205,xd=206,_d=207,yd=208,vd=209,Md=210,Sd=211,bd=212,wd=213,Td=214,Zo=0,Jo=1,Ko=2,Tr=3,$o=4,jo=5,tl=6,el=7,Gh=0,Ad=1,Ed=2,zi=0,Hh=1,Wh=2,Xh=3,qh=4,Yh=5,Qh=6,Va=7;var Zh=300,as=301,Rs=302,Ga=303,Ha=304,nl=1e3,Di=1001,il=1002,je=1003,Dl=1004;var Jh=1005;var Bn=1006,Rd=1007;var Js=1008;var Hn=1009,Kh=1010,$h=1011,Br=1012,Nl=1013,Mi=1014,ei=1015,Si=1016,Ul=1017,Fl=1018,Ks=1020,jh=35902,tu=35899,eu=1021,nu=1022,bi=1023,Ui=1026,ki=1027,Ol=1028,Bl=1029,Cs=1030,zl=1031;var kl=1033,Wa=33776,Xa=33777,qa=33778,Ya=33779,Vl=35840,Gl=35841,Hl=35842,Wl=35843,Xl=36196,ql=37492,Yl=37496,Ql=37488,Zl=37489,Qa=37490,Jl=37491,Kl=37808,$l=37809,jl=37810,tc=37811,ec=37812,nc=37813,ic=37814,sc=37815,rc=37816,ac=37817,oc=37818,lc=37819,cc=37820,hc=37821,uc=36492,fc=36494,dc=36495,pc=36283,mc=36284,Za=36285,gc=36286;var oa=2300,sl=2301,Yo=2302,Th=2303,Ah=2400,Eh=2401,Rh=2402;var Cd=3200;var xc=0,Pd=1,os="",Fn="srgb",la="srgb-linear",ca="linear",Be="srgb";var Qo=7680;var Id=519,Ld=512,Dd=513,Nd=514,iu=515,Ud=516,Fd=517,su=518,ru=519,Od=35044,ls=35048;var au="300 es",oi=2e3,Ar=2001;function $m(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}var jm={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(jm.Float16Array=Float16Array);function t0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function ha(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Bd(){let i=ha("canvas");return i.style.display="block",i}var Sf={},Er=null;function ou(...i){let t="THREE."+i.shift();Er?Er("log",t,...i):console.log(t,...i)}function zd(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function ee(...i){i=zd(i);let t="THREE."+i.shift();if(Er)Er("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function jt(...i){i=zd(i);let t="THREE."+i.shift();if(Er)Er("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Ni(...i){let t=i.join(" ");t in Sf||(Sf[t]=!0,ee(...i))}function kd(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var Vd={[Zo]:Zo,[Ko]:tl,[$o]:$o,[Tr]:jo,[Jo]:Jo,[tl]:Ko,[el]:el,[jo]:Tr},Fi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Tn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var $c=Math.PI/180,rl=180/Math.PI;function zr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Tn[i&255]+Tn[i>>8&255]+Tn[i>>16&255]+Tn[i>>24&255]+"-"+Tn[t&255]+Tn[t>>8&255]+"-"+Tn[t>>16&15|64]+Tn[t>>24&255]+"-"+Tn[e&63|128]+Tn[e>>8&255]+"-"+Tn[e>>16&255]+Tn[e>>24&255]+Tn[n&255]+Tn[n>>8&255]+Tn[n>>16&255]+Tn[n>>24&255]).toLowerCase()}function be(i,t,e){return Math.max(t,Math.min(e,i))}function e0(i,t){return(i%t+t)%t}function jc(i,t,e){return(1-e)*i+e*t}function _c(i){return Math.pow(2,Math.floor(Math.log2(i)))}function lu(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function n0(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=lu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function i0(i,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return i;let e=lu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var pu=class pu{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=be(this.x,t.x,e.x),this.y=be(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=be(this.x,t,e),this.y=be(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(be(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(be(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};pu.prototype.isVector2=!0;var mt=pu,Vn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let l=n[s+0],c=n[s+1],h=n[s+2],u=n[s+3],d=r[a+0],m=r[a+1],f=r[a+2],x=r[a+3];if(u!==x||l!==d||c!==m||h!==f){let p=l*d+c*m+h*f+u*x;p<0&&(d=-d,m=-m,f=-f,x=-x,p=-p);let g=1-o;if(p<.9995){let v=Math.acos(p),S=Math.sin(v);g=Math.sin(g*v)/S,o=Math.sin(o*v)/S,l=l*g+d*o,c=c*g+m*o,h=h*g+f*o,u=u*g+x*o}else{l=l*g+d*o,c=c*g+m*o,h=h*g+f*o,u=u*g+x*o;let v=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=v,c*=v,h*=v,u*=v}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],l=n[s+1],c=n[s+2],h=n[s+3],u=r[a],d=r[a+1],m=r[a+2],f=r[a+3];return t[e]=o*f+h*u+l*m-c*d,t[e+1]=l*f+h*d+c*u-o*m,t[e+2]=c*f+h*m+o*d-l*u,t[e+3]=h*f-o*u-l*d-c*m,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(s/2),u=o(r/2),d=l(n/2),m=l(s/2),f=l(r/2);switch(a){case"XYZ":this._x=d*h*u+c*m*f,this._y=c*m*u-d*h*f,this._z=c*h*f+d*m*u,this._w=c*h*u-d*m*f;break;case"YXZ":this._x=d*h*u+c*m*f,this._y=c*m*u-d*h*f,this._z=c*h*f-d*m*u,this._w=c*h*u+d*m*f;break;case"ZXY":this._x=d*h*u-c*m*f,this._y=c*m*u+d*h*f,this._z=c*h*f+d*m*u,this._w=c*h*u-d*m*f;break;case"ZYX":this._x=d*h*u-c*m*f,this._y=c*m*u+d*h*f,this._z=c*h*f-d*m*u,this._w=c*h*u+d*m*f;break;case"YZX":this._x=d*h*u+c*m*f,this._y=c*m*u+d*h*f,this._z=c*h*f-d*m*u,this._w=c*h*u-d*m*f;break;case"XZY":this._x=d*h*u-c*m*f,this._y=c*m*u-d*h*f,this._z=c*h*f+d*m*u,this._w=c*h*u+d*m*f;break;default:ee("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],d=n+o+u;if(d>0){let m=.5/Math.sqrt(d+1);this._w=.25/m,this._x=(h-l)*m,this._y=(r-c)*m,this._z=(a-s)*m}else if(n>o&&n>u){let m=2*Math.sqrt(1+n-o-u);this._w=(h-l)/m,this._x=.25*m,this._y=(s+a)/m,this._z=(r+c)/m}else if(o>u){let m=2*Math.sqrt(1+o-n-u);this._w=(r-c)/m,this._x=(s+a)/m,this._y=.25*m,this._z=(l+h)/m}else{let m=2*Math.sqrt(1+u-n-o);this._w=(a-s)/m,this._x=(r+c)/m,this._y=(l+h)/m,this._z=.25*m}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(be(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=n*h+a*o+s*c-r*l,this._y=s*h+a*l+r*o-n*c,this._z=r*h+a*c+n*l-s*o,this._w=a*h-n*o-s*l-r*c,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+n*e,this._y=this._y*l+s*e,this._z=this._z*l+r*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},mu=class mu{constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(bf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(bf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*s-o*n),h=2*(o*e-r*s),u=2*(r*n-a*e);return this.x=e+l*c+a*u-o*h,this.y=n+l*h+o*c-r*u,this.z=s+l*u+r*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=be(this.x,t.x,e.x),this.y=be(this.y,t.y,e.y),this.z=be(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=be(this.x,t,e),this.y=be(this.y,t,e),this.z=be(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(be(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,l=e.z;return this.x=s*l-r*o,this.y=r*a-n*l,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return th.copy(this).projectOnVector(t),this.sub(th)}reflect(t){return this.sub(th.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(be(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};mu.prototype.isVector3=!0;var z=mu,th=new z,bf=new Vn,gu=class gu{constructor(t,e,n,s,r,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c)}set(t,e,n,s,r,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],m=n[5],f=n[8],x=s[0],p=s[3],g=s[6],v=s[1],S=s[4],b=s[7],P=s[2],C=s[5],y=s[8];return r[0]=a*x+o*v+l*P,r[3]=a*p+o*S+l*C,r[6]=a*g+o*b+l*y,r[1]=c*x+h*v+u*P,r[4]=c*p+h*S+u*C,r[7]=c*g+h*b+u*y,r[2]=d*x+m*v+f*P,r[5]=d*p+m*S+f*C,r[8]=d*g+m*b+f*y,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-n*r*h+n*o*l+s*r*c-s*a*l}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,d=o*l-h*r,m=c*r-a*l,f=e*u+n*d+s*m;if(f===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/f;return t[0]=u*x,t[1]=(s*c-h*n)*x,t[2]=(o*n-s*a)*x,t[3]=d*x,t[4]=(h*e-s*l)*x,t[5]=(s*r-o*e)*x,t[6]=m*x,t[7]=(n*l-c*e)*x,t[8]=(a*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*a+c*o)+a+t,-s*c,s*l,-s*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Ni("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(eh.makeScale(t,e)),this}rotate(t){return Ni("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(eh.makeRotation(-t)),this}translate(t,e){return Ni("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(eh.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}};gu.prototype.isMatrix3=!0;var ae=gu,eh=new ae,wf=new ae().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Tf=new ae().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function s0(){let i={enabled:!0,workingColorSpace:la,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Be&&(s.r=ns(s.r),s.g=ns(s.g),s.b=ns(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Be&&(s.r=wr(s.r),s.g=wr(s.g),s.b=wr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===os?ca:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[la]:{primaries:t,whitePoint:n,transfer:ca,toXYZ:wf,fromXYZ:Tf,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Fn},outputColorSpaceConfig:{drawingBufferColorSpace:Fn}},[Fn]:{primaries:t,whitePoint:n,transfer:Be,toXYZ:wf,fromXYZ:Tf,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Fn}}}),i}var Re=s0();function ns(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function wr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var hr,al=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{hr===void 0&&(hr=ha("canvas")),hr.width=t.width,hr.height=t.height;let s=hr.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=hr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ha("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=ns(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(ns(e[n]/255)*255):e[n]=ns(e[n]);return{data:e,width:t.width,height:t.height}}else return ee("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},r0=0,Rr=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:r0++}),this.uuid=zr(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(nh(s[a].image)):r.push(nh(s[a]))}else r=nh(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function nh(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?al.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(ee("Texture: Unable to serialize Texture."),{})}var a0=0,ih=new z,Gn=class i extends Fi{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Di,s=Di,r=Bn,a=Js,o=bi,l=Hn,c=i.DEFAULT_ANISOTROPY,h=os){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:a0++}),this.uuid=zr(),this.name="",this.source=new Rr(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new mt(0,0),this.repeat=new mt(1,1),this.center=new mt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ae,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(ih).x}get height(){return this.source.getSize(ih).y}get depth(){return this.source.getSize(ih).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){ee(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ee(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Zh)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case nl:t.x=t.x-Math.floor(t.x);break;case Di:t.x=t.x<0?0:1;break;case il:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case nl:t.y=t.y-Math.floor(t.y);break;case Di:t.y=t.y<0?0:1;break;case il:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Gn.DEFAULT_IMAGE=null;Gn.DEFAULT_MAPPING=Zh;Gn.DEFAULT_ANISOTROPY=1;var xu=class xu{constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=be(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,l=t.elements,c=l[0],h=l[4],u=l[8],d=l[1],m=l[5],f=l[9],x=l[2],p=l[6],g=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-x)<.01&&Math.abs(f-p)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+x)<.1&&Math.abs(f+p)<.1&&Math.abs(c+m+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,b=(m+1)/2,P=(g+1)/2,C=(h+d)/4,y=(u+x)/4,E=(f+p)/4;return S>b&&S>P?S<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(S),s=C/n,r=y/n):b>P?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=C/s,r=E/s):P<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(P),n=y/r,s=E/r),this.set(n,s,r,e),this}let v=Math.sqrt((p-f)*(p-f)+(u-x)*(u-x)+(d-h)*(d-h));return Math.abs(v)<.001&&(v=1),this.x=(p-f)/v,this.y=(u-x)/v,this.z=(d-h)/v,this.w=Math.acos((c+m+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=be(this.x,t.x,e.x),this.y=be(this.y,t.y,e.y),this.z=be(this.z,t.z,e.z),this.w=be(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=be(this.x,t,e),this.y=be(this.y,t,e),this.z=be(this.z,t,e),this.w=be(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(be(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};xu.prototype.isVector4=!0;var We=xu,ol=class extends Fi{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new We(0,0,t,e),this.scissorTest=!1,this.viewport=new We(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new Gn({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Bn,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let s=this._depthTexture;this.textures.length===0&&s!==null&&s.renderTarget===this&&(s.image.width=t,s.image.height=e,s.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Rr(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Jn=class extends ol{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ua=class extends Gn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=Di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ll=class extends Gn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=je,this.minFilter=je,this.wrapR=Di,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var Ll=class Ll{constructor(t,e,n,s,r,a,o,l,c,h,u,d,m,f,x,p){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,l,c,h,u,d,m,f,x,p)}set(t,e,n,s,r,a,o,l,c,h,u,d,m,f,x,p){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=s,g[1]=r,g[5]=a,g[9]=o,g[13]=l,g[2]=c,g[6]=h,g[10]=u,g[14]=d,g[3]=m,g[7]=f,g[11]=x,g[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ll().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/ur.setFromMatrixColumn(t,0).length(),r=1/ur.setFromMatrixColumn(t,1).length(),a=1/ur.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(s),c=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let d=a*h,m=a*u,f=o*h,x=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=m+f*c,e[5]=d-x*c,e[9]=-o*l,e[2]=x-d*c,e[6]=f+m*c,e[10]=a*l}else if(t.order==="YXZ"){let d=l*h,m=l*u,f=c*h,x=c*u;e[0]=d+x*o,e[4]=f*o-m,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=m*o-f,e[6]=x+d*o,e[10]=a*l}else if(t.order==="ZXY"){let d=l*h,m=l*u,f=c*h,x=c*u;e[0]=d-x*o,e[4]=-a*u,e[8]=f+m*o,e[1]=m+f*o,e[5]=a*h,e[9]=x-d*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let d=a*h,m=a*u,f=o*h,x=o*u;e[0]=l*h,e[4]=f*c-m,e[8]=d*c+x,e[1]=l*u,e[5]=x*c+d,e[9]=m*c-f,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let d=a*l,m=a*c,f=o*l,x=o*c;e[0]=l*h,e[4]=x-d*u,e[8]=f*u+m,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=m*u+f,e[10]=d-x*u}else if(t.order==="XZY"){let d=a*l,m=a*c,f=o*l,x=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=d*u+x,e[5]=a*h,e[9]=m*u-f,e[2]=f*u-m,e[6]=o*h,e[10]=x*u+d}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(o0,t,l0)}lookAt(t,e,n){let s=this.elements;return Qn.subVectors(t,e),Qn.lengthSq()===0&&(Qn.z=1),Qn.normalize(),gs.crossVectors(n,Qn),gs.lengthSq()===0&&(Math.abs(n.z)===1?Qn.x+=1e-4:Qn.z+=1e-4,Qn.normalize(),gs.crossVectors(n,Qn)),gs.normalize(),yo.crossVectors(Qn,gs),s[0]=gs.x,s[4]=yo.x,s[8]=Qn.x,s[1]=gs.y,s[5]=yo.y,s[9]=Qn.y,s[2]=gs.z,s[6]=yo.z,s[10]=Qn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],m=n[13],f=n[2],x=n[6],p=n[10],g=n[14],v=n[3],S=n[7],b=n[11],P=n[15],C=s[0],y=s[4],E=s[8],w=s[12],M=s[1],R=s[5],D=s[9],L=s[13],U=s[2],k=s[6],q=s[10],V=s[14],J=s[3],X=s[7],tt=s[11],pt=s[15];return r[0]=a*C+o*M+l*U+c*J,r[4]=a*y+o*R+l*k+c*X,r[8]=a*E+o*D+l*q+c*tt,r[12]=a*w+o*L+l*V+c*pt,r[1]=h*C+u*M+d*U+m*J,r[5]=h*y+u*R+d*k+m*X,r[9]=h*E+u*D+d*q+m*tt,r[13]=h*w+u*L+d*V+m*pt,r[2]=f*C+x*M+p*U+g*J,r[6]=f*y+x*R+p*k+g*X,r[10]=f*E+x*D+p*q+g*tt,r[14]=f*w+x*L+p*V+g*pt,r[3]=v*C+S*M+b*U+P*J,r[7]=v*y+S*R+b*k+P*X,r[11]=v*E+S*D+b*q+P*tt,r[15]=v*w+S*L+b*V+P*pt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],d=t[10],m=t[14],f=t[3],x=t[7],p=t[11],g=t[15],v=l*m-c*d,S=o*m-c*u,b=o*d-l*u,P=a*m-c*h,C=a*d-l*h,y=a*u-o*h;return e*(x*v-p*S+g*b)-n*(f*v-p*P+g*C)+s*(f*S-x*P+g*y)-r*(f*b-x*C+p*y)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-n*(r*h-o*l)+s*(r*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],d=t[10],m=t[11],f=t[12],x=t[13],p=t[14],g=t[15],v=e*o-n*a,S=e*l-s*a,b=e*c-r*a,P=n*l-s*o,C=n*c-r*o,y=s*c-r*l,E=h*x-u*f,w=h*p-d*f,M=h*g-m*f,R=u*p-d*x,D=u*g-m*x,L=d*g-m*p,U=v*L-S*D+b*R+P*M-C*w+y*E;if(U===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/U;return t[0]=(o*L-l*D+c*R)*k,t[1]=(s*D-n*L-r*R)*k,t[2]=(x*y-p*C+g*P)*k,t[3]=(d*C-u*y-m*P)*k,t[4]=(l*M-a*L-c*w)*k,t[5]=(e*L-s*M+r*w)*k,t[6]=(p*b-f*y-g*S)*k,t[7]=(h*y-d*b+m*S)*k,t[8]=(a*D-o*M+c*E)*k,t[9]=(n*M-e*D-r*E)*k,t[10]=(f*C-x*b+g*v)*k,t[11]=(u*b-h*C-m*v)*k,t[12]=(o*w-a*R-l*E)*k,t[13]=(e*R-n*w+s*E)*k,t[14]=(x*S-f*P-p*v)*k,t[15]=(h*P-u*S+d*v)*k,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,l=t.z,c=r*a,h=r*o;return this.set(c*a+n,c*o-s*l,c*l+s*o,0,c*o+s*l,h*o+n,h*l-s*a,0,c*l-s*o,h*l+s*a,r*l*l+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,l=e._w,c=r+r,h=a+a,u=o+o,d=r*c,m=r*h,f=r*u,x=a*h,p=a*u,g=o*u,v=l*c,S=l*h,b=l*u,P=n.x,C=n.y,y=n.z;return s[0]=(1-(x+g))*P,s[1]=(m+b)*P,s[2]=(f-S)*P,s[3]=0,s[4]=(m-b)*C,s[5]=(1-(d+g))*C,s[6]=(p+v)*C,s[7]=0,s[8]=(f+S)*y,s[9]=(p-v)*y,s[10]=(1-(d+x))*y,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=ur.set(s[0],s[1],s[2]).length(),o=ur.set(s[4],s[5],s[6]).length(),l=ur.set(s[8],s[9],s[10]).length();r<0&&(a=-a),pi.copy(this);let c=1/a,h=1/o,u=1/l;return pi.elements[0]*=c,pi.elements[1]*=c,pi.elements[2]*=c,pi.elements[4]*=h,pi.elements[5]*=h,pi.elements[6]*=h,pi.elements[8]*=u,pi.elements[9]*=u,pi.elements[10]*=u,e.setFromRotationMatrix(pi),n.x=a,n.y=o,n.z=l,this}makePerspective(t,e,n,s,r,a,o=oi,l=!1){let c=this.elements,h=2*r/(e-t),u=2*r/(n-s),d=(e+t)/(e-t),m=(n+s)/(n-s),f,x;if(l)f=r/(a-r),x=a*r/(a-r);else if(o===oi)f=-(a+r)/(a-r),x=-2*a*r/(a-r);else if(o===Ar)f=-a/(a-r),x=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=m,c[13]=0,c[2]=0,c[6]=0,c[10]=f,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=oi,l=!1){let c=this.elements,h=2/(e-t),u=2/(n-s),d=-(e+t)/(e-t),m=-(n+s)/(n-s),f,x;if(l)f=1/(a-r),x=a/(a-r);else if(o===oi)f=-2/(a-r),x=-(a+r)/(a-r);else if(o===Ar)f=-1/(a-r),x=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=m,c[2]=0,c[6]=0,c[10]=f,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}};Ll.prototype.isMatrix4=!0;var Ue=Ll,ur=new z,pi=new Ue,o0=new z(0,0,0),l0=new z(1,1,1),gs=new z,yo=new z,Qn=new z,Af=new Ue,Ef=new Vn,vi=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],l=s[1],c=s[5],h=s[9],u=s[2],d=s[6],m=s[10];switch(e){case"XYZ":this._y=Math.asin(be(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,m),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-be(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,m),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(be(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,m),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-be(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,m),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(be(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(o,m));break;case"XZY":this._z=Math.asin(-be(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,m),this._y=0);break;default:ee("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Af.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Af,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ef.setFromEuler(this),this.setFromQuaternion(Ef,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};vi.DEFAULT_ORDER="XYZ";var Cr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},c0=0,Rf=new z,fr=new Vn,Ki=new Ue,vo=new z,$r=new z,h0=new z,u0=new Vn,Cf=new z(1,0,0),Pf=new z(0,1,0),If=new z(0,0,1),Lf={type:"added"},f0={type:"removed"},dr={type:"childadded",child:null},sh={type:"childremoved",child:null},rh=!0,ah=!0,ln=class i extends Fi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:c0++}),this.uuid=zr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new z,e=new vi,n=new Vn,s=new z(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new Ue},normalMatrix:{value:new ae}}),this.matrix=new Ue,this.matrixWorld=new Ue,this.matrixAutoUpdate=rh,this.matrixWorldAutoUpdate=ah,this.matrixWorldNeedsUpdate=!1,this.layers=new Cr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return fr.setFromAxisAngle(t,e),this.quaternion.multiply(fr),this}rotateOnWorldAxis(t,e){return fr.setFromAxisAngle(t,e),this.quaternion.premultiply(fr),this}rotateX(t){return this.rotateOnAxis(Cf,t)}rotateY(t){return this.rotateOnAxis(Pf,t)}rotateZ(t){return this.rotateOnAxis(If,t)}translateOnAxis(t,e){return Rf.copy(t).applyQuaternion(this.quaternion),this.position.add(Rf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Cf,t)}translateY(t){return this.translateOnAxis(Pf,t)}translateZ(t){return this.translateOnAxis(If,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ki.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?vo.copy(t):vo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),$r.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ki.lookAt($r,vo,this.up):Ki.lookAt(vo,$r,this.up),this.quaternion.setFromRotationMatrix(Ki),s&&(Ki.extractRotation(s.matrixWorld),fr.setFromRotationMatrix(Ki),this.quaternion.premultiply(fr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(jt("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Lf),dr.child=t,this.dispatchEvent(dr),dr.child=null):jt("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(f0),sh.child=t,this.dispatchEvent(sh),sh.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ki.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ki.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ki),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Lf),dr.child=t,this.dispatchEvent(dr),dr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,t,h0),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose($r,u0,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,s.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(s.count=this.count),this.isInstancedMesh&&(s.type="InstancedMesh",s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(s.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(t.shapes,u)}else r(t.shapes,l)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(r(t.materials,this.material[l]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];s.animations.push(r(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),d=a(t.skeletons),m=a(t.animations),f=a(t.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),m.length>0&&(n.animations=m),f.length>0&&(n.nodes=f)}return n.object=s,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),rh}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Ni('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),rh=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ah}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Ni('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),ah=t}};ln.DEFAULT_UP=new z(0,1,0);var xe=class extends ln{constructor(){super(),this.isGroup=!0,this.type="Group"}},d0={type:"move"},Pr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new xe,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new xe,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new z,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new z),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new xe,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new z,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new z,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let x of t.hand.values()){let p=e.getJointPose(x,n),g=this._getHandJoint(c,x);p!==null&&(g.matrix.fromArray(p.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=p.radius),g.visible=p!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),m=.02,f=.005;c.inputState.pinching&&d>m+f?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&d<=m-f&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(d0)))}return o!==null&&(o.visible=s!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new xe;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Gd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},mi={h:0,s:0,l:0},zs={h:0,s:0,l:0};function oh(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ot=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Fn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Re.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Re.workingColorSpace){return this.r=t,this.g=e,this.b=n,Re.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Re.workingColorSpace){if(t=e0(t,1),e=be(e,0,1),n=be(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=oh(a,r,t+1/3),this.g=oh(a,r,t),this.b=oh(a,r,t-1/3)}return Re.colorSpaceToWorking(this,s),this}setStyle(t,e=Fn){function n(r){r!==void 0&&parseFloat(r)<1&&ee("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:ee("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);ee("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Fn){let n=Gd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):ee("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=ns(t.r),this.g=ns(t.g),this.b=ns(t.b),this}copyLinearToSRGB(t){return this.r=wr(t.r),this.g=wr(t.g),this.b=wr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Fn){return Re.workingToColorSpace(An.copy(this),t),Math.round(be(An.r*255,0,255))*65536+Math.round(be(An.g*255,0,255))*256+Math.round(be(An.b*255,0,255))}getHexString(t=Fn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Re.workingColorSpace){Re.workingToColorSpace(An.copy(this),e);let n=An.r,s=An.g,r=An.b,a=Math.max(n,s,r),o=Math.min(n,s,r),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case n:l=(s-r)/u+(s<r?6:0);break;case s:l=(r-n)/u+2;break;case r:l=(n-s)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=Re.workingColorSpace){return Re.workingToColorSpace(An.copy(this),e),t.r=An.r,t.g=An.g,t.b=An.b,t}getStyle(t=Fn){Re.workingToColorSpace(An.copy(this),t);let e=An.r,n=An.g,s=An.b;return t!==Fn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(mi),this.setHSL(mi.h+t,mi.s+e,mi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(mi),t.getHSL(zs),mi.s===0&&(mi.h=zs.h),zs.s===0&&(zs.h=mi.h);let n=jc(mi.h,zs.h,e),s=jc(mi.s,zs.s,e),r=jc(mi.l,zs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},An=new Ot;Ot.NAMES=Gd;var fa=class i{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Ot(t),this.near=e,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Ws=class extends ln{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new vi,this.environmentIntensity=1,this.environmentRotation=new vi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},gi=new z,$i=new z,lh=new z,ji=new z,pr=new z,mr=new z,Df=new z,ch=new z,hh=new z,uh=new z,fh=new We,dh=new We,ph=new We,da=class i{constructor(t=new z,e=new z,n=new z){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),gi.subVectors(t,e),s.cross(gi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){gi.subVectors(s,e),$i.subVectors(n,e),lh.subVectors(t,e);let a=gi.dot(gi),o=gi.dot($i),l=gi.dot(lh),c=$i.dot($i),h=$i.dot(lh),u=a*c-o*o;if(u===0)return r.set(0,0,0),null;let d=1/u,m=(c*l-o*h)*d,f=(a*h-o*l)*d;return r.set(1-m-f,f,m)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,ji)===null?!1:ji.x>=0&&ji.y>=0&&ji.x+ji.y<=1}static getInterpolation(t,e,n,s,r,a,o,l){return this.getBarycoord(t,e,n,s,ji)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,ji.x),l.addScaledVector(a,ji.y),l.addScaledVector(o,ji.z),l)}static getInterpolatedAttribute(t,e,n,s,r,a){return fh.setScalar(0),dh.setScalar(0),ph.setScalar(0),fh.fromBufferAttribute(t,e),dh.fromBufferAttribute(t,n),ph.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(fh,r.x),a.addScaledVector(dh,r.y),a.addScaledVector(ph,r.z),a}static isFrontFacing(t,e,n,s){return gi.subVectors(n,e),$i.subVectors(t,e),gi.cross($i).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return gi.subVectors(this.c,this.b),$i.subVectors(this.a,this.b),gi.cross($i).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;pr.subVectors(s,n),mr.subVectors(r,n),ch.subVectors(t,n);let l=pr.dot(ch),c=mr.dot(ch);if(l<=0&&c<=0)return e.copy(n);hh.subVectors(t,s);let h=pr.dot(hh),u=mr.dot(hh);if(h>=0&&u<=h)return e.copy(s);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(n).addScaledVector(pr,a);uh.subVectors(t,r);let m=pr.dot(uh),f=mr.dot(uh);if(f>=0&&m<=f)return e.copy(r);let x=m*c-l*f;if(x<=0&&c>=0&&f<=0)return o=c/(c-f),e.copy(n).addScaledVector(mr,o);let p=h*f-m*u;if(p<=0&&u-h>=0&&m-f>=0)return Df.subVectors(r,s),o=(u-h)/(u-h+(m-f)),e.copy(s).addScaledVector(Df,o);let g=1/(p+x+d);return a=x*g,o=d*g,e.copy(n).addScaledVector(pr,a).addScaledVector(mr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Oi=class{constructor(t=new z(1/0,1/0,1/0),e=new z(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(xi.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(xi.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=xi.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,xi):xi.fromBufferAttribute(r,a),xi.applyMatrix4(t.matrixWorld),this.expandByPoint(xi);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Mo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Mo.copy(n.boundingBox)),Mo.applyMatrix4(t.matrixWorld),this.union(Mo)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,xi),xi.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(jr),So.subVectors(this.max,jr),gr.subVectors(t.a,jr),xr.subVectors(t.b,jr),_r.subVectors(t.c,jr),!mh(p0,gr,xr,_r,So)))return!1;xs.subVectors(xr,gr),_s.subVectors(_r,xr),ks.subVectors(gr,_r);let e=[0,-xs.z,xs.y,0,-_s.z,_s.y,0,-ks.z,ks.y,xs.z,0,-xs.x,_s.z,0,-_s.x,ks.z,0,-ks.x,-xs.y,xs.x,0,-_s.y,_s.x,0,-ks.y,ks.x,0];return mh(e,gr,xr,_r,So)?(bo.crossVectors(xs,_s),e=[bo.x,bo.y,bo.z],mh(e,gr,xr,_r,So)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,xi).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(xi).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(ts[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),ts[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),ts[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),ts[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),ts[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),ts[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),ts[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),ts[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(ts),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},ts=[new z,new z,new z,new z,new z,new z,new z,new z],xi=new z,Mo=new Oi,gr=new z,xr=new z,_r=new z,xs=new z,_s=new z,ks=new z,jr=new z,So=new z,bo=new z,Vs=new z,p0=[1,0,0,0,1,0,0,0,1];function mh(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Vs.fromArray(i,r);let o=s.x*Math.abs(Vs.x)+s.y*Math.abs(Vs.y)+s.z*Math.abs(Vs.z),l=t.dot(Vs),c=e.dot(Vs),h=n.dot(Vs);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var on=new z,wo=new mt,m0=0,yi=class extends Fi{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:m0++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Od,this.updateRanges=[],this.gpuType=ei,this.version=0,this._normalizationScale=t!==void 0?lu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)wo.fromBufferAttribute(this,e),wo.applyMatrix3(t),this.setXY(e,wo.x,wo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)on.fromBufferAttribute(this,e),on.applyMatrix3(t),this.setXYZ(e,on.x,on.y,on.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)on.fromBufferAttribute(this,e),on.applyMatrix4(t),this.setXYZ(e,on.x,on.y,on.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)on.fromBufferAttribute(this,e),on.applyNormalMatrix(t),this.setXYZ(e,on.x,on.y,on.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)on.fromBufferAttribute(this,e),on.transformDirection(t),this.setXYZ(e,on.x,on.y,on.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):n0(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):i0(t,this.array)}};var pa=class extends yi{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var ma=class extends yi{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ze=class extends yi{constructor(t,e,n){super(new Float32Array(t),e,n)}},g0=new Oi,ta=new z,gh=new z,Ms=class{constructor(t=new z,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):g0.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ta.subVectors(t,this.center);let e=ta.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ta,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(gh.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ta.copy(t.center).add(gh)),this.expandByPoint(ta.copy(t.center).sub(gh))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},x0=0,ai=new Ue,xh=new ln,yr=new z,Zn=new Oi,ea=new Oi,Ii=new z,To=new z,Ao=new z,Kn=class i extends Fi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:x0++}),this.uuid=zr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new($m(t)?ma:pa)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ae().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return ai.makeRotationFromQuaternion(t),this.applyMatrix4(ai),this}rotateX(t){return ai.makeRotationX(t),this.applyMatrix4(ai),this}rotateY(t){return ai.makeRotationY(t),this.applyMatrix4(ai),this}rotateZ(t){return ai.makeRotationZ(t),this.applyMatrix4(ai),this}translate(t,e,n){return ai.makeTranslation(t,e,n),this.applyMatrix4(ai),this}scale(t,e,n){return ai.makeScale(t,e,n),this.applyMatrix4(ai),this}lookAt(t){return xh.lookAt(t),xh.updateMatrix(),this.applyMatrix4(xh.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(yr).negate(),this.translate(yr.x,yr.y,yr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Ze(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&ee("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Oi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new z(-1/0,-1/0,-1/0),new z(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Zn.setFromBufferAttribute(r),this.morphTargetsRelative?(To.addVectors(this.boundingBox.min,Zn.min),Ao.addVectors(this.boundingBox.max,Zn.max),this.boundingBox.expandByPoint(To),this.boundingBox.expandByPoint(Ao)):(this.boundingBox.expandByPoint(Zn.min),this.boundingBox.expandByPoint(Zn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&jt('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Ms);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){jt("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new z,1/0);return}if(t){let n=this.boundingSphere.center;if(Zn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];ea.setFromBufferAttribute(o),this.morphTargetsRelative?(To.addVectors(Zn.min,ea.min),Ao.addVectors(Zn.max,ea.max),Zn.expandByPoint(To),Zn.expandByPoint(Ao)):(Zn.expandByPoint(ea.min),Zn.expandByPoint(ea.max))}Zn.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)Ii.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(Ii));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Ii.fromBufferAttribute(o,c),l&&(yr.fromBufferAttribute(t,c),Ii.add(yr)),s=Math.max(s,n.distanceToSquared(Ii))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&jt('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){jt("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new yi(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(n.count);for(let w=0;w<n.count;w++)o[w]=new z,l[w]=new z;let h=new z,u=new z,d=new z,m=new mt,f=new mt,x=new mt,p=new z,g=new z;function v(w,M,R){c[w]=c[M]=c[R]=1,h.fromBufferAttribute(n,w),u.fromBufferAttribute(n,M),d.fromBufferAttribute(n,R),m.fromBufferAttribute(r,w),f.fromBufferAttribute(r,M),x.fromBufferAttribute(r,R),u.sub(h),d.sub(h),f.sub(m),x.sub(m);let D=1/(f.x*x.y-x.x*f.y);isFinite(D)&&(p.copy(u).multiplyScalar(x.y).addScaledVector(d,-f.y).multiplyScalar(D),g.copy(d).multiplyScalar(f.x).addScaledVector(u,-x.x).multiplyScalar(D),o[w].add(p),o[M].add(p),o[R].add(p),l[w].add(g),l[M].add(g),l[R].add(g))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let w=0,M=S.length;w<M;++w){let R=S[w],D=R.start,L=R.count;for(let U=D,k=Math.min(t.count,D+L);U<k;U+=3)v(t.getX(U+0),t.getX(U+1),t.getX(U+2))}let b=new z,P=new z,C=new z,y=new z;function E(w){C.fromBufferAttribute(s,w),y.copy(C);let M=o[w];b.copy(M),b.sub(C.multiplyScalar(C.dot(M))).normalize(),b.lengthSq()===0&&(Math.abs(y.x)<.9?b.set(1,0,0):b.set(0,1,0),b.crossVectors(y,b).normalize()),P.crossVectors(y,M);let D=P.dot(l[w])<0?-1:1;a.setXYZW(w,b.x,b.y,b.z,D)}for(let w=0,M=n.count;w<M;++w)c[w]&&E(w);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new yi(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let d=0,m=n.count;d<m;d++)n.setXYZ(d,0,0,0);let s=new z,r=new z,a=new z,o=new z,l=new z,c=new z,h=new z,u=new z;if(t)for(let d=0,m=t.count;d<m;d+=3){let f=t.getX(d+0),x=t.getX(d+1),p=t.getX(d+2);s.fromBufferAttribute(e,f),r.fromBufferAttribute(e,x),a.fromBufferAttribute(e,p),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),o.fromBufferAttribute(n,f),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,p),o.add(h),l.add(h),c.add(h),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(p,c.x,c.y,c.z)}else for(let d=0,m=e.count;d<m;d+=3)s.fromBufferAttribute(e,d+0),r.fromBufferAttribute(e,d+1),a.fromBufferAttribute(e,d+2),h.subVectors(a,r),u.subVectors(s,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)Ii.fromBufferAttribute(t,e),Ii.normalize(),t.setXYZ(e,Ii.x,Ii.y,Ii.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,d=new c.constructor(l.length*h),m=0,f=0;for(let x=0,p=l.length;x<p;x++){o.isInterleavedBufferAttribute?m=l[x]*o.data.stride+o.offset:m=l[x]*h;for(let g=0;g<h;g++)d[f++]=c[m++]}return new yi(d,h,u)}if(this.index===null)return ee("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let l=s[o],c=t(l,n);e.setAttribute(o,c)}let r=this.morphAttributes;for(let o in r){let l=[],c=r[o];for(let h=0,u=c.length;h<u;h++){let d=c[h],m=t(d,n);l.push(m)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let l in n){let c=n[l];t.data.attributes[l]=c.toJSON(t.data)}let s={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let m=c[u];h.push(m.toJSON(t.data))}h.length>0&&(s[l]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let c in s){let h=s[c];this.setAttribute(c,h.clone(e))}let r=t.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,m=u.length;d<m;d++)h.push(u[d].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var _h=new z,_0=new z,y0=new ae,_i=class{constructor(t=new z(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=_h.subVectors(n,e).cross(_0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(_h),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||y0.getNormalMatrix(t),s=this.coplanarPoint(_h).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},v0=0,Ss=class extends Fi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:v0++}),this.uuid=zr(),this.name="",this.type="Material",this.blending=Or,this.side=Es,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=kh,this.blendDst=Vh,this.blendEquation=Zs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ot(0,0,0),this.blendAlpha=0,this.depthFunc=Tr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Id,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Qo,this.stencilZFail=Qo,this.stencilZPass=Qo,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){ee(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){ee(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let l=r[o];delete l.metadata,a.push(l)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ot().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new _i().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new mt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new mt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var es=new z,yh=new z,Eo=new z,Ro=new z,ga=class{constructor(t=new z,e=new z(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,es)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=es.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(es.copy(this.origin).addScaledVector(this.direction,e),es.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){yh.copy(t).add(e).multiplyScalar(.5),Eo.copy(e).sub(t).normalize(),Ro.copy(this.origin).sub(yh);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Eo),o=Ro.dot(this.direction),l=-Ro.dot(Eo),c=Ro.lengthSq(),h=Math.abs(1-a*a),u,d,m,f;if(h>0)if(u=a*l-o,d=a*o-l,f=r*h,u>=0)if(d>=-f)if(d<=f){let x=1/h;u*=x,d*=x,m=u*(u+a*d+2*o)+d*(a*u+d+2*l)+c}else d=r,u=Math.max(0,-(a*d+o)),m=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(a*d+o)),m=-u*u+d*(d+2*l)+c;else d<=-f?(u=Math.max(0,-(-a*r+o)),d=u>0?-r:Math.min(Math.max(-r,-l),r),m=-u*u+d*(d+2*l)+c):d<=f?(u=0,d=Math.min(Math.max(-r,-l),r),m=d*(d+2*l)+c):(u=Math.max(0,-(a*r+o)),d=u>0?r:Math.min(Math.max(-r,-l),r),m=-u*u+d*(d+2*l)+c);else d=a>0?-r:r,u=Math.max(0,-(a*d+o)),m=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(yh).addScaledVector(Eo,d),m}intersectSphere(t,e){if(t.radius<0)return null;es.subVectors(t.center,this.origin);let n=es.dot(this.direction),s=es.dot(es)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(t.min.x-d.x)*c,s=(t.max.x-d.x)*c):(n=(t.max.x-d.x)*c,s=(t.min.x-d.x)*c),h>=0?(r=(t.min.y-d.y)*h,a=(t.max.y-d.y)*h):(r=(t.max.y-d.y)*h,a=(t.min.y-d.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),u>=0?(o=(t.min.z-d.z)*u,l=(t.max.z-d.z)*u):(o=(t.max.z-d.z)*u,l=(t.min.z-d.z)*u),n>l||o>s)||((o>n||n!==n)&&(n=o),(l<s||s!==s)&&(s=l),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,es)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,d=t.y-a.y,m=t.z-a.z,f=e.x-a.x,x=e.y-a.y,p=e.z-a.z,g=n.x-a.x,v=n.y-a.y,S=n.z-a.z,b=Math.abs(l),P=Math.abs(c),C=Math.abs(h),y,E,w,M,R,D,L,U,k,q,V,J;if(b>=P&&b>=C?(w=l,D=u,k=f,J=g,l>=0?(y=c,E=h,M=d,R=m,L=x,U=p,q=v,V=S):(y=h,E=c,M=m,R=d,L=p,U=x,q=S,V=v)):P>=C?(w=c,D=d,k=x,J=v,c>=0?(y=h,E=l,M=m,R=u,L=p,U=f,q=S,V=g):(y=l,E=h,M=u,R=m,L=f,U=p,q=g,V=S)):(w=h,D=m,k=p,J=S,h>=0?(y=l,E=c,M=u,R=d,L=f,U=x,q=g,V=v):(y=c,E=l,M=d,R=u,L=x,U=f,q=v,V=g)),w===0)return null;let X=y/w,tt=E/w,pt=1/w,Lt=M-X*D,te=R-tt*D,K=L-X*k,Et=U-tt*k,Ft=q-X*J,Yt=V-tt*J,Rt=Ft*Et-Yt*K,Qt=Lt*Yt-te*Ft,qe=K*te-Et*Lt;if(s){if(Rt<0||Qt<0||qe<0)return null}else if((Rt<0||Qt<0||qe<0)&&(Rt>0||Qt>0||qe>0))return null;let Kt=Rt+Qt+qe;if(Kt===0)return null;let ye=pt*(Rt*D+Qt*k+qe*J);return(Kt>0?ye<0:ye>0)?null:this.at(ye/Kt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},is=class extends Ss{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ot(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vi,this.combine=Gh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Nf=new Ue,Gs=new ga,Co=new Ms,Uf=new z,Po=new z,Io=new z,Lo=new z,Ff=new z,Of=new z,Bf=new z,Do=new mt,No=new mt,Uo=new mt,vh=new We,Fo=new We,zf=new z,Oo=new z,sn=class extends ln{constructor(t=new Kn,e=new is){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let s=this.geometry,r=s.attributes[t],a=s.morphAttributes[t],o=s.morphTargetsRelative;n.fromBufferAttribute(r,e);let l=this.morphTargetInfluences;if(a&&l){Fo.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(vh.fromBufferAttribute(a[c],e),o?Fo.addScaledVector(vh,u):Fo.addScaledVector(vh.sub(n),u))}n.add(Fo)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Co.copy(n.boundingSphere),Co.applyMatrix4(r),Gs.copy(t.ray).recast(t.near),!(Co.containsPoint(Gs.origin)===!1&&(Gs.intersectSphere(Co,Uf)===null||Gs.origin.distanceToSquared(Uf)>(t.far-t.near)**2))&&(Nf.copy(r).invert(),Gs.copy(t.ray).applyMatrix4(Nf),!(n.boundingBox!==null&&Gs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Gs)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,m=r.drawRange;if(o!==null)if(Array.isArray(a))for(let f=0,x=d.length;f<x;f++){let p=d[f],g=a[p.materialIndex],v=Math.max(p.start,m.start),S=Math.min(o.count,Math.min(p.start+p.count,m.start+m.count));for(let b=v,P=S;b<P;b+=3){let C=o.getX(b),y=o.getX(b+1),E=o.getX(b+2);s=Bo(this,g,t,n,c,h,u,C,y,E),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let f=Math.max(0,m.start),x=Math.min(o.count,m.start+m.count);for(let p=f,g=x;p<g;p+=3){let v=o.getX(p),S=o.getX(p+1),b=o.getX(p+2);s=Bo(this,a,t,n,c,h,u,v,S,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(l!==void 0)if(Array.isArray(a))for(let f=0,x=d.length;f<x;f++){let p=d[f],g=a[p.materialIndex],v=Math.max(p.start,m.start),S=Math.min(l.count,Math.min(p.start+p.count,m.start+m.count));for(let b=v,P=S;b<P;b+=3){let C=b,y=b+1,E=b+2;s=Bo(this,g,t,n,c,h,u,C,y,E),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let f=Math.max(0,m.start),x=Math.min(l.count,m.start+m.count);for(let p=f,g=x;p<g;p+=3){let v=p,S=p+1,b=p+2;s=Bo(this,a,t,n,c,h,u,v,S,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function M0(i,t,e,n,s,r,a,o){let l;if(t.side===xn?l=n.intersectTriangle(a,r,s,!0,o):l=n.intersectTriangle(s,r,a,t.side===Es,o),l===null)return null;Oo.copy(o),Oo.applyMatrix4(i.matrixWorld);let c=e.ray.origin.distanceTo(Oo);return c<e.near||c>e.far?null:{distance:c,point:Oo.clone(),object:i}}function Bo(i,t,e,n,s,r,a,o,l,c){i.getVertexAttribute("position",o,Po),i.getVertexAttribute("position",l,Io),i.getVertexAttribute("position",c,Lo);let h=M0(i,t,e,n,Po,Io,Lo,zf);if(h){let u=new z;da.getBarycoord(zf,Po,Io,Lo,u),s&&(i.getVertexAttribute("uv",o,Do),i.getVertexAttribute("uv",l,No),i.getVertexAttribute("uv",c,Uo),h.uv=new mt().addScaledVector(Do,u.x).addScaledVector(No,u.y).addScaledVector(Uo,u.z)),r&&(i.getVertexAttribute("uv1",o,Do),i.getVertexAttribute("uv1",l,No),i.getVertexAttribute("uv1",c,Uo),h.uv1=new mt().addScaledVector(Do,u.x).addScaledVector(No,u.y).addScaledVector(Uo,u.z)),a&&(i.getVertexAttribute("normal",o,Ff),i.getVertexAttribute("normal",l,Of),i.getVertexAttribute("normal",c,Bf),h.normal=new z().addScaledVector(Ff,u.x).addScaledVector(Of,u.y).addScaledVector(Bf,u.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a:o,b:l,c,normal:new z,materialIndex:0};da.getNormal(Po,Io,Lo,d.normal),h.face=d,h.barycoord=u}return h}var xa=class extends Gn{constructor(t=null,e=1,n=1,s,r,a,o,l,c=je,h=je,u,d){super(null,a,o,l,c,h,s,r,u,d),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var _a=class extends yi{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},vr=new Ue,kf=new Ue,zo=[],Vf=new Oi,S0=new Ue,na=new sn,ia=new Ms,vn=class extends sn{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new _a(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,S0)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Oi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,vr),Vf.copy(t.boundingBox).applyMatrix4(vr),this.boundingBox.union(Vf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Ms),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,vr),ia.copy(t.boundingSphere).applyMatrix4(vr),this.boundingSphere.union(ia)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=s[a+o]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(na.geometry=this.geometry,na.material=this.material,na.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ia.copy(this.boundingSphere),ia.applyMatrix4(n),t.ray.intersectsSphere(ia)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,vr),kf.multiplyMatrices(n,vr),na.matrixWorld=kf,na.raycast(t,zo);for(let a=0,o=zo.length;a<o;a++){let l=zo[a];l.instanceId=r,l.object=this,e.push(l)}zo.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new _a(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new xa(new Float32Array(s*this.count),s,this.count,Ol,ei));let r=this.morphTexture.source.data.data,a=0;for(let c=0;c<n.length;c++)a+=n[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=s*t;return r[l]=o,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Hs=new Ms,b0=new mt(.5,.5),ko=new z,bs=class{constructor(t=new _i,e=new _i,n=new _i,s=new _i,r=new _i,a=new _i){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=oi,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],m=r[7],f=r[8],x=r[9],p=r[10],g=r[11],v=r[12],S=r[13],b=r[14],P=r[15];if(s[0].setComponents(c-a,m-h,g-f,P-v).normalize(),s[1].setComponents(c+a,m+h,g+f,P+v).normalize(),s[2].setComponents(c+o,m+u,g+x,P+S).normalize(),s[3].setComponents(c-o,m-u,g-x,P-S).normalize(),n)s[4].setComponents(l,d,p,b).normalize(),s[5].setComponents(c-l,m-d,g-p,P-b).normalize();else if(s[4].setComponents(c-l,m-d,g-p,P-b).normalize(),e===oi)s[5].setComponents(c+l,m+d,g+p,P+b).normalize();else if(e===Ar)s[5].setComponents(l,d,p,b).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Hs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Hs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Hs)}intersectsSprite(t){Hs.center.set(0,0,0);let e=b0.distanceTo(t.center);return Hs.radius=.7071067811865476+e,Hs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Hs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ko.x=s.normal.x>0?t.max.x:t.min.x,ko.y=s.normal.y>0?t.max.y:t.min.y,ko.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ko)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Gf=new Ue,cl=class i{constructor(){this.coordinateSystem=oi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];Gf.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new bs),n[s].setFromProjectionMatrix(Gf,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new bs),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var ya=class extends Gn{constructor(t=[],e=as,n,s,r,a,o,l,c,h){super(t,e,n,s,r,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}};var ss=class extends Gn{constructor(t,e,n=Mi,s,r,a,o=je,l=je,c,h=Ui,u=1){if(h!==Ui&&h!==ki)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:t,height:e,depth:u};super(d,s,r,a,o,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Rr(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},va=class extends ss{constructor(t,e=Mi,n=as,s,r,a=je,o=je,l,c=Ui){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ma=class extends Gn{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Ir=class i extends Kn{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let l=[],c=[],h=[],u=[],d=0,m=0;f("z","y","x",-1,-1,n,e,t,a,r,0),f("z","y","x",1,-1,n,e,-t,a,r,1),f("x","z","y",1,1,t,n,e,s,a,2),f("x","z","y",1,-1,t,n,-e,s,a,3),f("x","y","z",1,-1,t,e,n,s,r,4),f("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(l),this.setAttribute("position",new Ze(c,3)),this.setAttribute("normal",new Ze(h,3)),this.setAttribute("uv",new Ze(u,2));function f(x,p,g,v,S,b,P,C,y,E,w){let M=b/y,R=P/E,D=b/2,L=P/2,U=C/2,k=y+1,q=E+1,V=0,J=0,X=new z;for(let tt=0;tt<q;tt++){let pt=tt*R-L;for(let Lt=0;Lt<k;Lt++){let te=Lt*M-D;X[x]=te*v,X[p]=pt*S,X[g]=U,c.push(X.x,X.y,X.z),X[x]=0,X[p]=0,X[g]=C>0?1:-1,h.push(X.x,X.y,X.z),u.push(Lt/y),u.push(1-tt/E),V+=1}}for(let tt=0;tt<E;tt++)for(let pt=0;pt<y;pt++){let Lt=d+pt+k*tt,te=d+pt+k*(tt+1),K=d+(pt+1)+k*(tt+1),Et=d+(pt+1)+k*tt;l.push(Lt,te,Et),l.push(te,K,Et),J+=6}o.addGroup(m,J,w),m+=J,d+=V}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var $n=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){ee("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,l=r-1,c;for(;o<=l;)if(s=Math.floor(o+(l-o)/2),c=n[s]-a,c<0)o=s+1;else if(c>0)l=s-1;else{l=s;break}if(s=l,n[s]===a)return s/(r-1);let h=n[s],d=n[s+1]-h,m=(a-h)/d;return(s+m)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),l=e||(a.isVector2?new mt:new z);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new z,s=[],r=[],a=[],o=new z,l=new Ue;for(let m=0;m<=t;m++){let f=m/t;s[m]=this.getTangentAt(f,new z)}r[0]=new z,a[0]=new z;let c=Number.MAX_VALUE,h=Math.abs(s[0].x),u=Math.abs(s[0].y),d=Math.abs(s[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let m=1;m<=t;m++){if(r[m]=r[m-1].clone(),a[m]=a[m-1].clone(),o.crossVectors(s[m-1],s[m]),o.length()>Number.EPSILON){o.normalize();let f=Math.acos(be(s[m-1].dot(s[m]),-1,1));r[m].applyMatrix4(l.makeRotationAxis(o,f))}a[m].crossVectors(s[m],r[m])}if(e===!0){let m=Math.acos(be(r[0].dot(r[t]),-1,1));m/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(m=-m);for(let f=1;f<=t;f++)r[f].applyMatrix4(l.makeRotationAxis(s[f],m*f)),a[f].crossVectors(s[f],r[f])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},Lr=class extends $n{constructor(t=0,e=0,n=1,s=1,r=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new mt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(a?r=0:r=s),this.aClockwise===!0&&!a&&(r===s?r=-s:r=r-s);let o=this.aStartAngle+t*r,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,m=c-this.aY;l=d*h-m*u+this.aX,c=d*u+m*h+this.aY}return n.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},hl=class extends Lr{constructor(t,e,n,s,r,a){super(t,e,n,n,s,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function cu(){let i=0,t=0,e=0,n=0;function s(r,a,o,l){i=r,t=o,e=-3*r+3*a-2*o-l,n=2*r-2*a+o+l}return{initCatmullRom:function(r,a,o,l,c){s(a,o,c*(o-r),c*(l-a))},initNonuniformCatmullRom:function(r,a,o,l,c,h,u){let d=(a-r)/c-(o-r)/(c+h)+(o-a)/h,m=(o-a)/h-(l-a)/(h+u)+(l-o)/u;d*=h,m*=h,s(a,o,d,m)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Hf=new z,Wf=new z,Mh=new cu,Sh=new cu,bh=new cu,ul=class extends $n{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new z){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:l===0&&o===r-1&&(o=r-2,l=1);let c,h;this.closed||o>0?c=s[(o-1)%r]:(Wf.subVectors(s[0],s[1]).add(s[0]),c=Wf);let u=s[o%r],d=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Hf.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Hf),this.curveType==="centripetal"||this.curveType==="chordal"){let m=this.curveType==="chordal"?.5:.25,f=Math.pow(c.distanceToSquared(u),m),x=Math.pow(u.distanceToSquared(d),m),p=Math.pow(d.distanceToSquared(h),m);x<1e-4&&(x=1),f<1e-4&&(f=x),p<1e-4&&(p=x),Mh.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,f,x,p),Sh.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,f,x,p),bh.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,f,x,p)}else this.curveType==="catmullrom"&&(Mh.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Sh.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),bh.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Mh.calc(l),Sh.calc(l),bh.calc(l)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new z().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Xf(i,t,e,n,s){let r=(n-t)*.5,a=(s-e)*.5,o=i*i,l=i*o;return(2*e-2*n+r+a)*l+(-3*e+3*n-2*r-a)*o+r*i+e}function w0(i,t){let e=1-i;return e*e*t}function T0(i,t){return 2*(1-i)*i*t}function A0(i,t){return i*i*t}function ra(i,t,e,n){return w0(i,t)+T0(i,e)+A0(i,n)}function E0(i,t){let e=1-i;return e*e*e*t}function R0(i,t){let e=1-i;return 3*e*e*i*t}function C0(i,t){return 3*(1-i)*i*i*t}function P0(i,t){return i*i*i*t}function aa(i,t,e,n,s){return E0(i,t)+R0(i,e)+C0(i,n)+P0(i,s)}var Sa=class extends $n{constructor(t=new mt,e=new mt,n=new mt,s=new mt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new mt){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(aa(t,s.x,r.x,a.x,o.x),aa(t,s.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},fl=class extends $n{constructor(t=new z,e=new z,n=new z,s=new z){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new z){let n=e,s=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(aa(t,s.x,r.x,a.x,o.x),aa(t,s.y,r.y,a.y,o.y),aa(t,s.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ba=class extends $n{constructor(t=new mt,e=new mt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new mt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new mt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},dl=class extends $n{constructor(t=new z,e=new z){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new z){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new z){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},wa=class extends $n{constructor(t=new mt,e=new mt,n=new mt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new mt){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ra(t,s.x,r.x,a.x),ra(t,s.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},pl=class extends $n{constructor(t=new z,e=new z,n=new z){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new z){let n=e,s=this.v0,r=this.v1,a=this.v2;return n.set(ra(t,s.x,r.x,a.x),ra(t,s.y,r.y,a.y),ra(t,s.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ta=class extends $n{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new mt){let n=e,s=this.points,r=(s.length-1)*t,a=Math.floor(r),o=r-a,l=s[a===0?a:a-1],c=s[a],h=s[a>s.length-2?s.length-1:a+1],u=s[a>s.length-3?s.length-1:a+2];return n.set(Xf(o,l.x,c.x,h.x,u.x),Xf(o,l.y,c.y,h.y,u.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new mt().fromArray(s))}return this}},Ch=Object.freeze({__proto__:null,ArcCurve:hl,CatmullRomCurve3:ul,CubicBezierCurve:Sa,CubicBezierCurve3:fl,EllipseCurve:Lr,LineCurve:ba,LineCurve3:dl,QuadraticBezierCurve:wa,QuadraticBezierCurve3:pl,SplineCurve:Ta}),ml=class extends $n{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Ch[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let a=s[r]-n,o=this.curves[r],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let a=r[s],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Ch[s.type]().fromJSON(s))}return this.cacheLengths=null,this}},rs=class extends ml{constructor(t){super(),this.type="Path",this.currentPoint=new mt,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new ba(this.currentPoint.clone(),new mt(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new wa(this.currentPoint.clone(),new mt(t,e),new mt(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,a){let o=new Sa(this.currentPoint.clone(),new mt(t,e),new mt(n,s),new mt(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Ta(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,n,s,r,a),this}absarc(t,e,n,s,r,a){return this.absellipse(t,e,n,n,s,r,a),this}ellipse(t,e,n,s,r,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,n,s,r,a,o,l),this}absellipse(t,e,n,s,r,a,o,l){let c=new Lr(t,e,n,s,r,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},En=class extends rs{constructor(t){super(t),this.uuid=zr(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new rs().fromJSON(s))}return this}};function I0(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Hd(i,0,s,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,l,c;if(n&&(r=F0(i,t,r,e)),i.length>80*e){o=i[0],l=i[1];let h=o,u=l;for(let d=e;d<s;d+=e){let m=i[d],f=i[d+1];m<o&&(o=m),f<l&&(l=f),m>h&&(h=m),f>u&&(u=f)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return Aa(r,a,e,o,l,c,0),a}function Hd(i,t,e,n,s){let r;if(s===Y0(i,t,e,n)>0)for(let a=t;a<e;a+=n)r=qf(a/n|0,i[a],i[a+1],r);else for(let a=e-n;a>=t;a-=n)r=qf(a/n|0,i[a],i[a+1],r);return r&&Dr(r,r.next)&&(Ra(r),r=r.next),r}function Xs(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Dr(e,e.next)||$e(e.prev,e,e.next)===0)){if(Ra(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Aa(i,t,e,n,s,r,a){if(!i)return;!a&&r&&V0(i,n,s,r);let o=i;for(;i.prev!==i.next;){let l=i.prev,c=i.next;if(r?D0(i,n,s,r):L0(i)){t.push(l.i,i.i,c.i),Ra(i),i=c.next,o=c.next;continue}if(i=c,i===o){a?a===1?(i=N0(Xs(i),t),Aa(i,t,e,n,s,r,2)):a===2&&U0(i,t,e,n,s,r):Aa(Xs(i),t,e,n,s,r,1);break}}}function L0(i){let t=i.prev,e=i,n=i.next;if($e(t,e,n)>=0)return!1;let s=t.x,r=e.x,a=n.x,o=t.y,l=e.y,c=n.y,h=Math.min(s,r,a),u=Math.min(o,l,c),d=Math.max(s,r,a),m=Math.max(o,l,c),f=n.next;for(;f!==t;){if(f.x>=h&&f.x<=d&&f.y>=u&&f.y<=m&&sa(s,o,r,l,a,c,f.x,f.y)&&$e(f.prev,f,f.next)>=0)return!1;f=f.next}return!0}function D0(i,t,e,n){let s=i.prev,r=i,a=i.next;if($e(s,r,a)>=0)return!1;let o=s.x,l=r.x,c=a.x,h=s.y,u=r.y,d=a.y,m=Math.min(o,l,c),f=Math.min(h,u,d),x=Math.max(o,l,c),p=Math.max(h,u,d),g=Ph(m,f,t,e,n),v=Ph(x,p,t,e,n),S=i.prevZ,b=i.nextZ;for(;S&&S.z>=g&&b&&b.z<=v;){if(S.x>=m&&S.x<=x&&S.y>=f&&S.y<=p&&S!==s&&S!==a&&sa(o,h,l,u,c,d,S.x,S.y)&&$e(S.prev,S,S.next)>=0||(S=S.prevZ,b.x>=m&&b.x<=x&&b.y>=f&&b.y<=p&&b!==s&&b!==a&&sa(o,h,l,u,c,d,b.x,b.y)&&$e(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;S&&S.z>=g;){if(S.x>=m&&S.x<=x&&S.y>=f&&S.y<=p&&S!==s&&S!==a&&sa(o,h,l,u,c,d,S.x,S.y)&&$e(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;b&&b.z<=v;){if(b.x>=m&&b.x<=x&&b.y>=f&&b.y<=p&&b!==s&&b!==a&&sa(o,h,l,u,c,d,b.x,b.y)&&$e(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function N0(i,t){let e=i;do{let n=e.prev,s=e.next.next;!Dr(n,s)&&Xd(n,e,e.next,s)&&Ea(n,s)&&Ea(s,n)&&(t.push(n.i,e.i,s.i),Ra(e),Ra(e.next),e=i=s),e=e.next}while(e!==i);return Xs(e)}function U0(i,t,e,n,s,r){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&W0(a,o)){let l=qd(a,o);a=Xs(a,a.next),l=Xs(l,l.next),Aa(a,t,e,n,s,r,0),Aa(l,t,e,n,s,r,0);return}o=o.next}a=a.next}while(a!==i)}function F0(i,t,e,n){let s=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,l=r<a-1?t[r+1]*n:i.length,c=Hd(i,o,l,n,!1);c===c.next&&(c.steiner=!0),s.push(H0(c))}s.sort(O0);for(let r=0;r<s.length;r++)e=B0(s[r],e);return e}function O0(i,t){let e=i.x-t.x;if(e===0&&(e=i.y-t.y,e===0)){let n=(i.next.y-i.y)/(i.next.x-i.x),s=(t.next.y-t.y)/(t.next.x-t.x);e=n-s}return e}function B0(i,t){let e=z0(i,t);if(!e)return t;let n=qd(e,i);return Xs(n,n.next),Xs(e,e.next)}function z0(i,t){let e=t,n=i.x,s=i.y,r=-1/0,a;if(Dr(i,e))return e;do{if(Dr(i,e.next))return e.next;if(s<=e.y&&s>=e.next.y&&e.next.y!==e.y){let u=e.x+(s-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=n&&u>r&&(r=u,a=e.x<e.next.x?e:e.next,u===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=l&&n!==e.x&&Wd(s<c?n:r,s,l,c,s<c?r:n,s,e.x,e.y)){let u=Math.abs(s-e.y)/(n-e.x);Ea(e,i)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&k0(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function k0(i,t){return $e(i.prev,i,t.prev)<0&&$e(t.next,i,i.next)<0}function V0(i,t,e,n){let s=i;do s.z===0&&(s.z=Ph(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,G0(s)}function G0(i){let t,e=1;do{let n=i,s;i=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||n.z<=a.z)?(s=n,n=n.nextZ,o--):(s=a,a=a.nextZ,l--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;n=a}r.nextZ=null,e*=2}while(t>1);return i}function Ph(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function H0(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Wd(i,t,e,n,s,r,a,o){return(s-a)*(t-o)>=(i-a)*(r-o)&&(i-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(s-a)*(n-o)}function sa(i,t,e,n,s,r,a,o){return!(i===a&&t===o)&&Wd(i,t,e,n,s,r,a,o)}function W0(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!X0(i,t)&&(Ea(i,t)&&Ea(t,i)&&q0(i,t)&&($e(i.prev,i,t.prev)||$e(i,t.prev,t))||Dr(i,t)&&$e(i.prev,i,i.next)>0&&$e(t.prev,t,t.next)>0)}function $e(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Dr(i,t){return i.x===t.x&&i.y===t.y}function Xd(i,t,e,n){let s=Go($e(i,t,e)),r=Go($e(i,t,n)),a=Go($e(e,n,i)),o=Go($e(e,n,t));return!!(s!==r&&a!==o||s===0&&Vo(i,e,t)||r===0&&Vo(i,n,t)||a===0&&Vo(e,i,n)||o===0&&Vo(e,t,n))}function Vo(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Go(i){return i>0?1:i<0?-1:0}function X0(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Xd(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Ea(i,t){return $e(i.prev,i,i.next)<0?$e(i,t,i.next)>=0&&$e(i,i.prev,t)>=0:$e(i,t,i.prev)<0||$e(i,i.next,t)<0}function q0(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function qd(i,t){let e=Ih(i.i,i.x,i.y),n=Ih(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function qf(i,t,e,n){let s=Ih(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function Ra(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ih(i,t,e){return{i,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Y0(i,t,e,n){let s=0;for(let r=t,a=e-n;r<e;r+=n)s+=(i[a]-i[r])*(i[r+1]+i[a+1]),a=r;return s}var Lh=class{static triangulate(t,e,n=2){return I0(t,e,n)}},vs=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];Yf(t),Qf(n,t);let a=t.length;e.forEach(Yf);for(let l=0;l<e.length;l++)s.push(a),a+=e[l].length,Qf(n,e[l]);let o=Lh.triangulate(n,s);for(let l=0;l<o.length;l+=3)r.push(o.slice(l,l+3));return r}};function Yf(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Qf(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Ca=class i extends Kn{constructor(t=new En([new mt(.5,.5),new mt(-.5,.5),new mt(-.5,-.5),new mt(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new Ze(s,3)),this.setAttribute("uv",new Ze(r,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,d=e.bevelEnabled!==void 0?e.bevelEnabled:!0,m=e.bevelThickness!==void 0?e.bevelThickness:.2,f=e.bevelSize!==void 0?e.bevelSize:m-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:Q0,S,b=!1,P,C,y,E;if(g){S=g.getSpacedPoints(h),b=!0,d=!1;let st=g.isCatmullRomCurve3?g.closed:!1;P=g.computeFrenetFrames(h,st),C=new z,y=new z,E=new z}d||(p=0,m=0,f=0,x=0);let w=o.extractPoints(c),M=w.shape,R=w.holes;!vs.isClockWise(M)&&(M=M.reverse());for(let st=0,_t=R.length;st<_t;st++){let ft=R[st];vs.isClockWise(ft)&&(R[st]=ft.reverse())}function L(st){let ft=10000000000000001e-36,Ut=st[0];for(let Tt=1;Tt<=st.length;Tt++){let ce=Tt%st.length,Wt=st[ce],ve=Wt.x-Ut.x,Ae=Wt.y-Ut.y,De=ve*ve+Ae*Ae,O=Math.max(Math.abs(Wt.x),Math.abs(Wt.y),Math.abs(Ut.x),Math.abs(Ut.y)),rn=ft*O*O;if(De<=rn){st.splice(ce,1),Tt--;continue}Ut=Wt}}L(M),R.forEach(L);let U=R.length,k=M;for(let st=0;st<U;st++){let _t=R[st];M=M.concat(_t)}function q(st,_t,ft){return _t||jt("ExtrudeGeometry: vec does not exist"),st.clone().addScaledVector(_t,ft)}let V=M.length;function J(st,_t,ft){let Ut,Tt,ce,Wt=st.x-_t.x,ve=st.y-_t.y,Ae=ft.x-st.x,De=ft.y-st.y,O=Wt*Wt+ve*ve,rn=Wt*De-ve*Ae;if(Math.abs(rn)>Number.EPSILON){let Me=Math.sqrt(O),Ve=Math.sqrt(Ae*Ae+De*De),gt=_t.x-ve/Me,en=_t.y+Wt/Me,$t=ft.x-De/Ve,oe=ft.y+Ae/Ve,I=(($t-gt)*De-(oe-en)*Ae)/(Wt*De-ve*Ae);Ut=gt+Wt*I-st.x,Tt=en+ve*I-st.y;let T=Ut*Ut+Tt*Tt;if(T<=2)return new mt(Ut,Tt);ce=Math.sqrt(T/2)}else{let Me=!1;Wt>Number.EPSILON?Ae>Number.EPSILON&&(Me=!0):Wt<-Number.EPSILON?Ae<-Number.EPSILON&&(Me=!0):Math.sign(ve)===Math.sign(De)&&(Me=!0),Me?(Ut=-ve,Tt=Wt,ce=Math.sqrt(O)):(Ut=Wt,Tt=ve,ce=Math.sqrt(O/2))}return new mt(Ut/ce,Tt/ce)}let X=[];for(let st=0,_t=k.length,ft=_t-1,Ut=st+1;st<_t;st++,ft++,Ut++)ft===_t&&(ft=0),Ut===_t&&(Ut=0),X[st]=J(k[st],k[ft],k[Ut]);let tt=[],pt,Lt=X.concat();for(let st=0,_t=U;st<_t;st++){let ft=R[st];pt=[];for(let Ut=0,Tt=ft.length,ce=Tt-1,Wt=Ut+1;Ut<Tt;Ut++,ce++,Wt++)ce===Tt&&(ce=0),Wt===Tt&&(Wt=0),pt[Ut]=J(ft[Ut],ft[ce],ft[Wt]);tt.push(pt),Lt=Lt.concat(pt)}let te;if(p===0)te=vs.triangulateShape(k,R);else{let st=[],_t=[];for(let ft=0;ft<p;ft++){let Ut=ft/p,Tt=m*Math.cos(Ut*Math.PI/2),ce=f*Math.sin(Ut*Math.PI/2)+x;for(let Wt=0,ve=k.length;Wt<ve;Wt++){let Ae=q(k[Wt],X[Wt],ce);Qt(Ae.x,Ae.y,-Tt),Ut===0&&st.push(Ae)}for(let Wt=0,ve=U;Wt<ve;Wt++){let Ae=R[Wt];pt=tt[Wt];let De=[];for(let O=0,rn=Ae.length;O<rn;O++){let Me=q(Ae[O],pt[O],ce);Qt(Me.x,Me.y,-Tt),Ut===0&&De.push(Me)}Ut===0&&_t.push(De)}}te=vs.triangulateShape(st,_t)}let K=te.length,Et=f+x;for(let st=0;st<V;st++){let _t=d?q(M[st],Lt[st],Et):M[st];b?(y.copy(P.normals[0]).multiplyScalar(_t.x),C.copy(P.binormals[0]).multiplyScalar(_t.y),E.copy(S[0]).add(y).add(C),Qt(E.x,E.y,E.z)):Qt(_t.x,_t.y,0)}for(let st=1;st<=h;st++)for(let _t=0;_t<V;_t++){let ft=d?q(M[_t],Lt[_t],Et):M[_t];b?(y.copy(P.normals[st]).multiplyScalar(ft.x),C.copy(P.binormals[st]).multiplyScalar(ft.y),E.copy(S[st]).add(y).add(C),Qt(E.x,E.y,E.z)):Qt(ft.x,ft.y,u/h*st)}for(let st=p-1;st>=0;st--){let _t=st/p,ft=m*Math.cos(_t*Math.PI/2),Ut=f*Math.sin(_t*Math.PI/2)+x;for(let Tt=0,ce=k.length;Tt<ce;Tt++){let Wt=q(k[Tt],X[Tt],Ut);Qt(Wt.x,Wt.y,u+ft)}for(let Tt=0,ce=R.length;Tt<ce;Tt++){let Wt=R[Tt];pt=tt[Tt];for(let ve=0,Ae=Wt.length;ve<Ae;ve++){let De=q(Wt[ve],pt[ve],Ut);b?Qt(De.x,De.y+S[h-1].y,S[h-1].x+ft):Qt(De.x,De.y,u+ft)}}}Ft(),Yt();function Ft(){let st=s.length/3;if(d){let _t=0,ft=V*_t;for(let Ut=0;Ut<K;Ut++){let Tt=te[Ut];qe(Tt[2]+ft,Tt[1]+ft,Tt[0]+ft)}_t=h+p*2,ft=V*_t;for(let Ut=0;Ut<K;Ut++){let Tt=te[Ut];qe(Tt[0]+ft,Tt[1]+ft,Tt[2]+ft)}}else{for(let _t=0;_t<K;_t++){let ft=te[_t];qe(ft[2],ft[1],ft[0])}for(let _t=0;_t<K;_t++){let ft=te[_t];qe(ft[0]+V*h,ft[1]+V*h,ft[2]+V*h)}}n.addGroup(st,s.length/3-st,0)}function Yt(){let st=s.length/3,_t=0;Rt(k,_t),_t+=k.length;for(let ft=0,Ut=R.length;ft<Ut;ft++){let Tt=R[ft];Rt(Tt,_t),_t+=Tt.length}n.addGroup(st,s.length/3-st,1)}function Rt(st,_t){let ft=st.length;for(;--ft>=0;){let Ut=ft,Tt=ft-1;Tt<0&&(Tt=st.length-1);for(let ce=0,Wt=h+p*2;ce<Wt;ce++){let ve=V*ce,Ae=V*(ce+1),De=_t+Ut+ve,O=_t+Tt+ve,rn=_t+Tt+Ae,Me=_t+Ut+Ae;Kt(De,O,rn,Me)}}}function Qt(st,_t,ft){l.push(st),l.push(_t),l.push(ft)}function qe(st,_t,ft){ye(st),ye(_t),ye(ft);let Ut=s.length/3,Tt=v.generateTopUV(n,s,Ut-3,Ut-2,Ut-1);Ce(Tt[0]),Ce(Tt[1]),Ce(Tt[2])}function Kt(st,_t,ft,Ut){ye(st),ye(_t),ye(Ut),ye(_t),ye(ft),ye(Ut);let Tt=s.length/3,ce=v.generateSideWallUV(n,s,Tt-6,Tt-3,Tt-2,Tt-1);Ce(ce[0]),Ce(ce[1]),Ce(ce[3]),Ce(ce[1]),Ce(ce[2]),Ce(ce[3])}function ye(st){s.push(l[st*3+0]),s.push(l[st*3+1]),s.push(l[st*3+2])}function Ce(st){r.push(st.x),r.push(st.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Z0(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Ch[s.type]().fromJSON(s)),new i(n,t.options)}},Q0={generateTopUV:function(i,t,e,n,s){let r=t[e*3],a=t[e*3+1],o=t[n*3],l=t[n*3+1],c=t[s*3],h=t[s*3+1];return[new mt(r,a),new mt(o,l),new mt(c,h)]},generateSideWallUV:function(i,t,e,n,s,r){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[n*3],h=t[n*3+1],u=t[n*3+2],d=t[s*3],m=t[s*3+1],f=t[s*3+2],x=t[r*3],p=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new mt(a,1-l),new mt(c,1-u),new mt(d,1-f),new mt(x,1-g)]:[new mt(o,1-l),new mt(h,1-u),new mt(m,1-f),new mt(p,1-g)]}};function Z0(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var qs=class i extends Kn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),l=Math.floor(s),c=o+1,h=l+1,u=t/o,d=e/l,m=[],f=[],x=[],p=[];for(let g=0;g<h;g++){let v=g*d-a;for(let S=0;S<c;S++){let b=S*u-r;f.push(b,-v,0),x.push(0,0,1),p.push(S/o),p.push(1-g/l)}}for(let g=0;g<l;g++)for(let v=0;v<o;v++){let S=v+c*g,b=v+c*(g+1),P=v+1+c*(g+1),C=v+1+c*g;m.push(S,b,C),m.push(b,P,C)}this.setIndex(m),this.setAttribute("position",new Ze(f,3)),this.setAttribute("normal",new Ze(x,3)),this.setAttribute("uv",new Ze(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Pa=class i extends Kn{constructor(t=.5,e=1,n=32,s=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:a},n=Math.max(3,n),s=Math.max(1,s);let o=[],l=[],c=[],h=[],u=t,d=(e-t)/s,m=new z,f=new mt;for(let x=0;x<=s;x++){for(let p=0;p<=n;p++){let g=r+p/n*a;m.x=u*Math.cos(g),m.y=u*Math.sin(g),l.push(m.x,m.y,m.z),c.push(0,0,1),f.x=(m.x/e+1)/2,f.y=(m.y/e+1)/2,h.push(f.x,f.y)}u+=d}for(let x=0;x<s;x++){let p=x*(n+1);for(let g=0;g<n;g++){let v=g+p,S=v,b=v+n+1,P=v+n+2,C=v+1;o.push(S,b,C),o.push(b,P,C)}}this.setIndex(o),this.setAttribute("position",new Ze(l,3)),this.setAttribute("normal",new Ze(c,3)),this.setAttribute("uv",new Ze(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}};var Nr=class i extends Kn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new z,d=new z,m=[],f=[],x=[],p=[];for(let g=0;g<=n;g++){let v=[],S=g/n,b=a+S*o,P=t*Math.cos(b),C=Math.sqrt(t*t-P*P),y=0;g===0&&a===0?y=.5/e:g===n&&l===Math.PI&&(y=-.5/e);for(let E=0;E<=e;E++){let w=E/e,M=s+w*r;u.x=-C*Math.cos(M),u.y=P,u.z=C*Math.sin(M),f.push(u.x,u.y,u.z),d.copy(u).normalize(),x.push(d.x,d.y,d.z),p.push(w+y,1-S),v.push(c++)}h.push(v)}for(let g=0;g<n;g++)for(let v=0;v<e;v++){let S=h[g][v+1],b=h[g][v],P=h[g+1][v],C=h[g+1][v+1];(g!==0||a>0)&&m.push(S,b,C),(g!==n-1||l<Math.PI)&&m.push(b,P,C)}this.setIndex(m),this.setAttribute("position",new Ze(f,3)),this.setAttribute("normal",new Ze(x,3)),this.setAttribute("uv",new Ze(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function $s(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Zf(s))s.isRenderTargetTexture?(ee("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Zf(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Rn(i){let t={};for(let e=0;e<i.length;e++){let n=$s(i[e]);for(let s in n)t[s]=n[s]}return t}function Zf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function J0(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function hu(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Re.workingColorSpace}var Yd={clone:$s,merge:Rn},K0=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,$0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,jn=class extends Ss{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=K0,this.fragmentShader=$0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=$s(t.uniforms),this.uniformsGroups=J0(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Ot().setHex(s.value);break;case"v2":this.uniforms[n].value=new mt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new z().fromArray(s.value);break;case"v4":this.uniforms[n].value=new We().fromArray(s.value);break;case"m3":this.uniforms[n].value=new ae().fromArray(s.value);break;case"m4":this.uniforms[n].value=new Ue().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},gl=class extends jn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Ia=class extends Ss{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ot(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ot(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=xc,this.normalScale=new mt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new vi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var xl=class extends Ss{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Cd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},_l=class extends Ss{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function Mr(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Ho(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var ws=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},yl=class extends ws{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ah,endingEnd:Ah}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],l=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Eh:r=t,o=2*e-n;break;case Rh:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case Eh:a=t,l=2*n-e;break;case Rh:a=1,l=n+s[1]-s[0];break;default:a=t-1,l=e}let c=(n-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,m=this._weightNext,f=(n-e)/(s-e),x=f*f,p=x*f,g=-d*p+2*d*x-d*f,v=(1+d)*p+(-1.5-2*d)*x+(-.5+d)*f+1,S=(-1-m)*p+(1.5+m)*x+.5*f,b=m*p-m*x;for(let P=0;P!==o;++P)r[P]=g*a[h+P]+v*a[c+P]+S*a[l+P]+b*a[u+P];return r}},vl=class extends ws{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(n-e)/(s-e),u=1-h;for(let d=0;d!==o;++d)r[d]=a[c+d]*u+a[l+d]*h;return r}},Ml=class extends ws{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Sl=class extends ws{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let f=(n-e)/(s-e),x=1-f;for(let p=0;p!==o;++p)r[p]=a[c+p]*x+a[l+p]*f;return r}let d=o*2,m=t-1;for(let f=0;f!==o;++f){let x=a[c+f],p=a[l+f],g=m*d+f*2,v=u[g],S=u[g+1],b=t*d+f*2,P=h[b],C=h[b+1],y=tg(n,e,v,P,s);r[f]=Qd(y,x,S,C,p)}return r}};function Qd(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function j0(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function tg(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=Qd(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let l=j0(r,t,e,n,s);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-o/l))}return r}var ti=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Mr(e,this.TimeBufferType),this.values=Mr(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Mr(t.times,Array),values:Mr(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Ho(t.settings)&&(n.settings={inTangents:Mr(t.settings.inTangents,Array),outTangents:Mr(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ml(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new vl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new yl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Sl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case oa:e=this.InterpolantFactoryMethodDiscrete;break;case sl:e=this.InterpolantFactoryMethodLinear;break;case Yo:e=this.InterpolantFactoryMethodSmooth;break;case Th:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return ee("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return oa;case this.InterpolantFactoryMethodLinear:return sl;case this.InterpolantFactoryMethodSmooth:return Yo;case this.InterpolantFactoryMethodBezier:return Th}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Ho(this.settings)&&(Jf(this.settings.inTangents,t),Jf(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Ho(this.settings)&&(Kf(this.settings.inTangents,t),Kf(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(jt("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(jt("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){jt("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){jt("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(s!==void 0&&t0(s))for(let o=0,l=s.length;o!==l;++o){let c=s[o];if(isNaN(c)){jt("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Yo,r=t.length-1,a=1;for(let o=1;o<r;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(s)l=!0;else{let u=o*n,d=u-n,m=u+n;for(let f=0;f!==n;++f){let x=e[u+f];if(x!==e[d+f]||x!==e[m+f]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*n,d=a*n;for(let m=0;m!==n;++m)e[d+m]=e[u+m]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,l=a*n,c=0;c!==n;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Ho(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Jf(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function Kf(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}ti.prototype.ValueTypeName="";ti.prototype.TimeBufferType=Float32Array;ti.prototype.ValueBufferType=Float32Array;ti.prototype.DefaultInterpolation=sl;var Ts=class extends ti{constructor(t,e,n){super(t,e,n)}};Ts.prototype.ValueTypeName="bool";Ts.prototype.ValueBufferType=Array;Ts.prototype.DefaultInterpolation=oa;Ts.prototype.InterpolantFactoryMethodLinear=void 0;Ts.prototype.InterpolantFactoryMethodSmooth=void 0;var bl=class extends ti{constructor(t,e,n,s){super(t,e,n,s)}};bl.prototype.ValueTypeName="color";var wl=class extends ti{constructor(t,e,n,s){super(t,e,n,s)}};wl.prototype.ValueTypeName="number";var Tl=class extends ws{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-e)/(s-e),c=t*o;for(let h=c+o;c!==h;c+=4)Vn.slerpFlat(r,0,a,c-o,a,c,l);return r}},La=class extends ti{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Tl(this.times,this.values,this.getValueSize(),t)}};La.prototype.ValueTypeName="quaternion";La.prototype.InterpolantFactoryMethodSmooth=void 0;var As=class extends ti{constructor(t,e,n){super(t,e,n)}};As.prototype.ValueTypeName="string";As.prototype.ValueBufferType=Array;As.prototype.DefaultInterpolation=oa;As.prototype.InterpolantFactoryMethodLinear=void 0;As.prototype.InterpolantFactoryMethodSmooth=void 0;var Al=class extends ti{constructor(t,e,n,s){super(t,e,n,s)}};Al.prototype.ValueTypeName="vector";var El=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let m=c[u],f=c[u+1];if(m.global&&(m.lastIndex=0),m.test(h))return f}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Zd=new El,Rl=class{constructor(t){this.manager=t!==void 0?t:Zd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Rl.DEFAULT_MATERIAL_NAME="__DEFAULT";var Da=class extends ln{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ot(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Na=class extends Da{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(ln.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ot(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},wh=new Ue,$f=new z,jf=new z,Cl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new mt(512,512),this.mapType=Hn,this.map=null,this.mapPass=null,this.matrix=new Ue,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new bs,this._frameExtents=new mt(1,1),this._viewportCount=1,this._viewports=[new We(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;$f.setFromMatrixPosition(t.matrixWorld),e.position.copy($f),jf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(jf),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){wh.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(wh,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,l=s?s.x/r.x:0,c=s?s.y/r.y:0;t.coordinateSystem===Ar||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(wh)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Wo=new z,Xo=new Vn,Li=new z,Ua=class extends ln{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ue,this.projectionMatrix=new Ue,this.projectionMatrixInverse=new Ue,this.coordinateSystem=oi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Wo,Xo,Li),Li.x===1&&Li.y===1&&Li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Wo,Xo,Li.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let s=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(Wo,Xo,Li),Li.x===1&&Li.y===1&&Li.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Wo,Xo,Li.set(1,1,1)).invert(),s}clone(){return new this.constructor().copy(this)}},ys=new z,td=new mt,ed=new mt,On=class extends Ua{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=rl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan($c*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return rl*2*Math.atan(Math.tan($c*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){ys.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(ys.x,ys.y).multiplyScalar(-t/ys.z),ys.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ys.x,ys.y).multiplyScalar(-t/ys.z)}getViewSize(t,e){return this.getViewBounds(t,td,ed),e.subVectors(ed,td)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan($c*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;r+=a.offsetX*s/l,e-=a.offsetY*n/c,s*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var Fa=class extends Ua{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,l=s-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,a=r+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Dh=class extends Cl{constructor(){super(new Fa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Oa=class extends Da{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(ln.DEFAULT_UP),this.updateMatrix(),this.target=new ln,this.shadow=new Dh}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var Sr=-90,br=1,Ur=class extends ln{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new On(Sr,br,t,e);s.layers=this.layers,this.add(s);let r=new On(Sr,br,t,e);r.layers=this.layers,this.add(r);let a=new On(Sr,br,t,e);a.layers=this.layers,this.add(a);let o=new On(Sr,br,t,e);o.layers=this.layers,this.add(o);let l=new On(Sr,br,t,e);l.layers=this.layers,this.add(l);let c=new On(Sr,br,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,l]=e;for(let c of e)this.remove(c);if(t===oi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ar)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,l,c,h]=this.children,u=t.getRenderTarget(),d=t.getActiveCubeFace(),m=t.getActiveMipmapLevel(),f=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let p=!1;t.isWebGLRenderer===!0?p=t.state.buffers.depth.getReversed():p=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(n,4,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),n.texture.mipmapsAutoUpdate=x,t.setRenderTarget(n,5,s),p&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,d,m),t.xr.enabled=f,n.texture.needsPMREMUpdate=!0}},Pl=class extends On{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var uu="\\[\\]\\.:\\/",eg=new RegExp("["+uu+"]","g"),fu="[^"+uu+"]",ng="[^"+uu.replace("\\.","")+"]",ig=/((?:WC+[\/:])*)/.source.replace("WC",fu),sg=/(WCOD+)?/.source.replace("WCOD",ng),rg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",fu),ag=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",fu),og=new RegExp("^"+ig+sg+rg+ag+"$"),lg=["material","materials","bones","map"],qo=["__proto__","constructor","prototype"],Nh=class{constructor(t,e,n){let s=n||Qe.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Qe=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(eg,"")}static parseTrackName(t){let e=og.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);lg.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let l=n(o.children);if(l)return l}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){ee("PropertyBinding: No target node found for track: "+this.path+".");return}if(qo.includes(n)||qo.includes(e.objectIndex)||qo.includes(s)||qo.includes(r)){jt("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let c=e.objectIndex;switch(n){case"materials":if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){jt("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){jt("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){jt("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){jt("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){jt("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(c!==void 0){if(t[c]===void 0){jt("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[s];if(a===void 0){let c=e.nodeName;jt("PropertyBinding: Trying to update property for track: "+c+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){jt("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){jt("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Qe.Composite=Nh;Qe.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Qe.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Qe.prototype.GetterByBindingType=[Qe.prototype._getValue_direct,Qe.prototype._getValue_array,Qe.prototype._getValue_arrayElement,Qe.prototype._getValue_toArray];Qe.prototype.SetterByBindingTypeAndVersioning=[[Qe.prototype._setValue_direct,Qe.prototype._setValue_direct_setNeedsUpdate,Qe.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Qe.prototype._setValue_array,Qe.prototype._setValue_array_setNeedsUpdate,Qe.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Qe.prototype._setValue_arrayElement,Qe.prototype._setValue_arrayElement_setNeedsUpdate,Qe.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Qe.prototype._setValue_fromArray,Qe.prototype._setValue_fromArray_setNeedsUpdate,Qe.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var AM=new Float32Array(1);var nd=new Ue,Ba=class{constructor(t,e,n=0,s=1/0){this.ray=new ga(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Cr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):jt("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return nd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(nd),this}intersectObject(t,e=!0,n=[]){return Uh(t,this,n,e),n.sort(id),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Uh(t[s],this,n,e);return n.sort(id),n}};function id(i,t){return i.distance-t.distance}function Uh(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let a=0,o=r.length;a<o;a++)Uh(r[a],t,e,!0)}}var _u=class _u{constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};_u.prototype.isMatrix2=!0;var Fh=_u,sd=new mt,Il=class{constructor(t=new mt(1/0,1/0),e=new mt(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=sd.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,sd).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}};var za=class{constructor(){this.type="ShapePath",this.color=new Ot,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new rs,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,s){return this.currentPath.quadraticCurveTo(t,e,n,s),this}bezierCurveTo(t,e,n,s,r,a){return this.currentPath.bezierCurveTo(t,e,n,s,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(l,c){let h=!1,u=c.length;for(let d=0,m=u-1;d<u;m=d++){let f=c[d],x=c[m];f.y>l.y!=x.y>l.y&&l.x<(x.x-f.x)*(l.y-f.y)/(x.y-f.y)+f.x&&(h=!h)}return h}function e(l,c){let h=c.getCenter(new mt);if(t(h,l))return h;let u=h.y,d=[],m=l.length;for(let f=0;f<m;f++){let x=l[f],p=l[(f+1)%m];if(x.y>u!=p.y>u){let g=x.x+(u-x.y)*(p.x-x.x)/(p.y-x.y);d.push(g)}}return d.length>1&&(d.sort((f,x)=>f-x),h.x=(d[0]+d[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(ee('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let s=n==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),r=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=vs.area(c);if(h===0)continue;let u=new Il;for(let d=0;d<c.length;d++)u.expandByPoint(c[d]);r.push({subPath:l,points:c,boundingBox:u,interiorPoint:e(c,u),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<r.length;l++){let c=r[l],h=0;for(let u=l-1;u>=0;u--){let d=r[u];if(d.boundingBox.containsBox(c.boundingBox)&&t(c.interiorPoint,d.points)){c.container=d.exclude?d.container:d,h=d.winding,c.winding+=h;break}}s(c.winding)===s(h)&&(c.exclude=!0)}for(let l of r)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of r){if(l.exclude||l.role!=="outer")continue;let c=new En;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of r){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new rs;h.curves=l.subPath.curves,c.holes.push(h)}return a}};function du(i,t,e,n){let s=cg(n);switch(e){case eu:return i*t;case Ol:return i*t/s.components*s.byteLength;case Bl:return i*t/s.components*s.byteLength;case Cs:return i*t*2/s.components*s.byteLength;case zl:return i*t*2/s.components*s.byteLength;case nu:return i*t*3/s.components*s.byteLength;case bi:return i*t*4/s.components*s.byteLength;case kl:return i*t*4/s.components*s.byteLength;case Wa:case Xa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case qa:case Ya:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Gl:case Wl:return Math.max(i,16)*Math.max(t,8)/4;case Vl:case Hl:return Math.max(i,8)*Math.max(t,8)/2;case Xl:case ql:case Ql:case Zl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Yl:case Qa:case Jl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Kl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case $l:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case jl:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case tc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case ec:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case nc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ic:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case sc:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case rc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case ac:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case oc:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case lc:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case cc:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case hc:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case uc:case fc:case dc:return Math.ceil(i/4)*Math.ceil(t/4)*16;case pc:case mc:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Za:case gc:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function cg(i){switch(i){case Hn:case Kh:return{byteLength:1,components:1};case Br:case $h:case Si:return{byteLength:2,components:1};case Ul:case Fl:return{byteLength:2,components:4};case Mi:case Nl:case ei:return{byteLength:4,components:1};case jh:case tu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?ee("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function xp(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function ug(i){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,d=h.byteLength,m=i.createBuffer();i.bindBuffer(c,m),i.bufferData(c,h,u),l.onUploadCallback();let f;if(h instanceof Float32Array)f=i.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)f=i.HALF_FLOAT;else if(h instanceof Uint16Array)f=i.UNSIGNED_SHORT;else if(h instanceof Int16Array)f=i.SHORT;else if(h instanceof Uint32Array)f=i.UNSIGNED_INT;else if(h instanceof Int32Array)f=i.INT;else if(h instanceof Int8Array)f=i.BYTE;else if(h instanceof Uint8Array)f=i.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)f=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:m,type:f,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:d}}function n(l,c,h){let u=c.array,d=c.updateRanges;if(i.bindBuffer(h,l),d.length===0)i.bufferSubData(h,0,u);else{d.sort(s);let m=0;for(let f=1;f<d.length;f++){let x=d[m],p=d[f];p.start<=x.start+x.count+1?x.count=Math.max(x.count,p.start+p.count-x.start):(++m,d[m]=p)}d.length=m+1;for(let f=0,x=d.length;f<x;f++){let p=d[f];i.bufferSubData(h,p.start*u.BYTES_PER_ELEMENT,u,p.start,p.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(l,c){return l.start-c.start}function r(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(i.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,l,c),h.version=l.version}}return{get:r,remove:a,update:o}}var fg=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,dg=`#ifdef USE_ALPHAHASH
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
#endif`,pg=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,mg=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gg=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,xg=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,_g=`#ifdef USE_AOMAP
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
#endif`,yg=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,vg=`#ifdef USE_BATCHING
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
#endif`,Mg=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Sg=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,bg=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,wg=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Tg=`#ifdef USE_IRIDESCENCE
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
#endif`,Ag=`#ifdef USE_BUMPMAP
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
#endif`,Eg=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Rg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Cg=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Pg=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Ig=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Lg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Dg=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ng=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Ug=`#define PI 3.141592653589793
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
} // validated`,Fg=`vec3 transformedNormal = objectNormal;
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
#endif`,Og=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bg=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zg=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,kg=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vg="gl_FragColor = linearToOutputTexel( gl_FragColor );",Gg=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Hg=`#ifdef USE_ENVMAP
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
#endif`,Wg=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Xg=`#ifdef USE_ENVMAP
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
#endif`,qg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Yg=`#ifdef USE_ENVMAP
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
#endif`,Qg=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zg=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Kg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,$g=`#ifdef USE_GRADIENTMAP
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
}`,jg=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,tx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,ex=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,nx=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,ix=`#ifdef USE_ANISOTROPY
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
#endif`,sx=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,rx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ax=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,ox=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lx=`PhysicalMaterial material;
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
#endif`,cx=`uniform sampler2D dfgLUT;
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
}`,hx=`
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
#endif`,ux=`#if defined( RE_IndirectDiffuse )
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
#endif`,fx=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,dx=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,px=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,mx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,gx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,xx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,_x=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,yx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,vx=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Mx=`#if defined( USE_POINTS_UV )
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
#endif`,Sx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,bx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,wx=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Tx=`#if defined( USE_MORPHCOLORS )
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
#endif`,Ax=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Ex=`#ifdef USE_MORPHTARGETS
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
#endif`,Rx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Cx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Px=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Ix=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Lx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Dx=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Nx=`#ifdef USE_NORMALMAP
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
#endif`,Ux=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Fx=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Ox=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Bx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,zx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,kx=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Vx=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Gx=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Hx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Wx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Xx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,qx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Yx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Qx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Zx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Jx=`float getShadowMask() {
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
}`,Kx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,$x=`#ifdef USE_SKINNING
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
#endif`,jx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,t1=`#ifdef USE_SKINNING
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
#endif`,e1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,n1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,i1=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,s1=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,r1=`#ifdef USE_TRANSMISSION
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
#endif`,a1=`#ifdef USE_TRANSMISSION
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
#endif`,o1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,l1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,c1=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,h1=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,u1=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,f1=`uniform sampler2D t2D;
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
}`,d1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,p1=`uniform float backgroundBlurriness;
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
}`,m1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,g1=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,x1=`#include <common>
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
}`,_1=`#if DEPTH_PACKING == 3200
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
}`,y1=`#define DISTANCE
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
}`,v1=`#define DISTANCE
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
}`,M1=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,S1=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,b1=`uniform float scale;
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
}`,w1=`uniform vec3 diffuse;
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
}`,T1=`#include <common>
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
}`,A1=`uniform vec3 diffuse;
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
}`,E1=`#define LAMBERT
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
}`,R1=`#define LAMBERT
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
}`,C1=`#define MATCAP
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
}`,P1=`#define MATCAP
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
}`,I1=`#define NORMAL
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
}`,L1=`#define NORMAL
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
}`,D1=`#define PHONG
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
}`,N1=`#define PHONG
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
}`,U1=`#define STANDARD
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
}`,F1=`#define STANDARD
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
}`,O1=`#define TOON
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
}`,B1=`#define TOON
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
}`,z1=`uniform float size;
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
}`,k1=`uniform vec3 diffuse;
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
}`,V1=`#include <common>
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
}`,G1=`uniform vec3 color;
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
}`,H1=`uniform float rotation;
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
}`,W1=`uniform vec3 diffuse;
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
}`,_e={alphahash_fragment:fg,alphahash_pars_fragment:dg,alphamap_fragment:pg,alphamap_pars_fragment:mg,alphatest_fragment:gg,alphatest_pars_fragment:xg,aomap_fragment:_g,aomap_pars_fragment:yg,batching_pars_vertex:vg,batching_vertex:Mg,begin_vertex:Sg,beginnormal_vertex:bg,bsdfs:wg,iridescence_fragment:Tg,bumpmap_pars_fragment:Ag,clipping_planes_fragment:Eg,clipping_planes_pars_fragment:Rg,clipping_planes_pars_vertex:Cg,clipping_planes_vertex:Pg,color_fragment:Ig,color_pars_fragment:Lg,color_pars_vertex:Dg,color_vertex:Ng,common:Ug,defaultnormal_vertex:Fg,displacementmap_pars_vertex:Og,displacementmap_vertex:Bg,emissivemap_fragment:zg,emissivemap_pars_fragment:kg,colorspace_fragment:Vg,colorspace_pars_fragment:Gg,envmap_fragment:Hg,envmap_common_pars_fragment:Wg,envmap_pars_fragment:Xg,envmap_pars_vertex:qg,envmap_physical_pars_fragment:ix,envmap_vertex:Yg,fog_vertex:Qg,fog_pars_vertex:Zg,fog_fragment:Jg,fog_pars_fragment:Kg,gradientmap_pars_fragment:$g,lightmap_pars_fragment:jg,lights_lambert_fragment:tx,lights_lambert_pars_fragment:ex,lights_pars_begin:nx,lights_toon_fragment:sx,lights_toon_pars_fragment:rx,lights_phong_fragment:ax,lights_phong_pars_fragment:ox,lights_physical_fragment:lx,lights_physical_pars_fragment:cx,lights_fragment_begin:hx,lights_fragment_maps:ux,lights_fragment_end:fx,lightprobes_pars_fragment:dx,logdepthbuf_fragment:px,logdepthbuf_pars_fragment:mx,logdepthbuf_pars_vertex:gx,logdepthbuf_vertex:xx,map_fragment:_x,map_pars_fragment:yx,map_particle_fragment:vx,map_particle_pars_fragment:Mx,metalnessmap_fragment:Sx,metalnessmap_pars_fragment:bx,morphinstance_vertex:wx,morphcolor_vertex:Tx,morphnormal_vertex:Ax,morphtarget_pars_vertex:Ex,morphtarget_vertex:Rx,normal_fragment_begin:Cx,normal_fragment_maps:Px,normal_pars_fragment:Ix,normal_pars_vertex:Lx,normal_vertex:Dx,normalmap_pars_fragment:Nx,clearcoat_normal_fragment_begin:Ux,clearcoat_normal_fragment_maps:Fx,clearcoat_pars_fragment:Ox,iridescence_pars_fragment:Bx,opaque_fragment:zx,packing:kx,premultiplied_alpha_fragment:Vx,project_vertex:Gx,dithering_fragment:Hx,dithering_pars_fragment:Wx,roughnessmap_fragment:Xx,roughnessmap_pars_fragment:qx,shadowmap_pars_fragment:Yx,shadowmap_pars_vertex:Qx,shadowmap_vertex:Zx,shadowmask_pars_fragment:Jx,skinbase_vertex:Kx,skinning_pars_vertex:$x,skinning_vertex:jx,skinnormal_vertex:t1,specularmap_fragment:e1,specularmap_pars_fragment:n1,tonemapping_fragment:i1,tonemapping_pars_fragment:s1,transmission_fragment:r1,transmission_pars_fragment:a1,uv_pars_fragment:o1,uv_pars_vertex:l1,uv_vertex:c1,worldpos_vertex:h1,background_vert:u1,background_frag:f1,backgroundCube_vert:d1,backgroundCube_frag:p1,cube_vert:m1,cube_frag:g1,depth_vert:x1,depth_frag:_1,distance_vert:y1,distance_frag:v1,equirect_vert:M1,equirect_frag:S1,linedashed_vert:b1,linedashed_frag:w1,meshbasic_vert:T1,meshbasic_frag:A1,meshlambert_vert:E1,meshlambert_frag:R1,meshmatcap_vert:C1,meshmatcap_frag:P1,meshnormal_vert:I1,meshnormal_frag:L1,meshphong_vert:D1,meshphong_frag:N1,meshphysical_vert:U1,meshphysical_frag:F1,meshtoon_vert:O1,meshtoon_frag:B1,points_vert:z1,points_frag:k1,shadow_vert:V1,shadow_frag:G1,sprite_vert:H1,sprite_frag:W1},$a=class extends Jn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new ya(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Ir(5,5,5),r=new jn({name:"CubemapFromEquirect",uniforms:$s(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:xn,blending:Qs});r.uniforms.tEquirect.value=e;let a=new sn(s,r),o=e.minFilter;return e.minFilter===Js&&(e.minFilter=Bn),new Ur(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},Mc=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Ur(1,10,null),this._boxMesh=new sn(new Ir(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===as||t.mapping===Rs?(this._cubemapMaterial===null&&(this._cubemapMaterial=Kd(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Jd(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Kd(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Jd(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Sc(i,t,e){return new $a(i,{minFilter:Js,generateMipmaps:t,type:Si,colorSpace:la,depthBuffer:e})}function Gr(i,t,e){return new jn({name:i,uniforms:t,vertexShader:_e.cube_vert,fragmentShader:e,side:xn,blending:Qs,depthTest:!1,depthWrite:!1})}function Jd(i){return Gr(i+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function Kd(i){return Gr(i+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var X1=256,$d=256,q1=512,Mu=class{constructor(t){this._cubeMapGenerator=new Mc(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let s=e*9-1,r=(s<0?Math.max(s+1,0):Math.pow(2,s))/64,a=Math.min(Math.max(_c(6/r),16),X1),o=Math.min(2*a,$d),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(r*r-c*c/3-l*l/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Sc(a,!1,!1),n.texture.minFilter=Bn);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=Y1());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(h*h),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,s=t.mapping===as||t.mapping===Rs?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(_c(s),$d),q1);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Sc(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function Y1(){return Gr("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var It={common:{diffuse:{value:new Ot(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ae}},envmap:{envMap:{value:null},envMapRotation:{value:new ae},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ae}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ae}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ae},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ae},normalScale:{value:new mt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ae},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ae}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ae}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ae}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ot(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Ot(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0},uvTransform:{value:new ae}},sprite:{diffuse:{value:new Ot(16777215)},opacity:{value:1},center:{value:new mt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ae},alphaMap:{value:null},alphaMapTransform:{value:new ae},alphaTest:{value:0}}},Gi={basic:{uniforms:Rn([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.fog]),vertexShader:_e.meshbasic_vert,fragmentShader:_e.meshbasic_frag},lambert:{uniforms:Rn([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new Ot(0)},envMapIntensity:{value:1}}]),vertexShader:_e.meshlambert_vert,fragmentShader:_e.meshlambert_frag},phong:{uniforms:Rn([It.common,It.specularmap,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.fog,It.lights,{emissive:{value:new Ot(0)},specular:{value:new Ot(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:_e.meshphong_vert,fragmentShader:_e.meshphong_frag},standard:{uniforms:Rn([It.common,It.envmap,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.roughnessmap,It.metalnessmap,It.fog,It.lights,{emissive:{value:new Ot(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:_e.meshphysical_vert,fragmentShader:_e.meshphysical_frag},toon:{uniforms:Rn([It.common,It.aomap,It.lightmap,It.emissivemap,It.bumpmap,It.normalmap,It.displacementmap,It.gradientmap,It.fog,It.lights,{emissive:{value:new Ot(0)}}]),vertexShader:_e.meshtoon_vert,fragmentShader:_e.meshtoon_frag},matcap:{uniforms:Rn([It.common,It.bumpmap,It.normalmap,It.displacementmap,It.fog,{matcap:{value:null}}]),vertexShader:_e.meshmatcap_vert,fragmentShader:_e.meshmatcap_frag},points:{uniforms:Rn([It.points,It.fog]),vertexShader:_e.points_vert,fragmentShader:_e.points_frag},dashed:{uniforms:Rn([It.common,It.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:_e.linedashed_vert,fragmentShader:_e.linedashed_frag},depth:{uniforms:Rn([It.common,It.displacementmap]),vertexShader:_e.depth_vert,fragmentShader:_e.depth_frag},normal:{uniforms:Rn([It.common,It.bumpmap,It.normalmap,It.displacementmap,{opacity:{value:1}}]),vertexShader:_e.meshnormal_vert,fragmentShader:_e.meshnormal_frag},sprite:{uniforms:Rn([It.sprite,It.fog]),vertexShader:_e.sprite_vert,fragmentShader:_e.sprite_frag},background:{uniforms:{uvTransform:{value:new ae},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:_e.background_vert,fragmentShader:_e.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ae}},vertexShader:_e.backgroundCube_vert,fragmentShader:_e.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:_e.cube_vert,fragmentShader:_e.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:_e.equirect_vert,fragmentShader:_e.equirect_frag},distance:{uniforms:Rn([It.common,It.displacementmap,{referencePosition:{value:new z},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:_e.distance_vert,fragmentShader:_e.distance_frag},shadow:{uniforms:Rn([It.lights,It.fog,{color:{value:new Ot(0)},opacity:{value:1}}]),vertexShader:_e.shadow_vert,fragmentShader:_e.shadow_frag}};Gi.physical={uniforms:Rn([Gi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ae},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ae},clearcoatNormalScale:{value:new mt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ae},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ae},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ae},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ae},sheen:{value:0},sheenColor:{value:new Ot(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ae},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ae},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ae},transmissionSamplerSize:{value:new mt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ae},attenuationDistance:{value:0},attenuationColor:{value:new Ot(0)},specularColor:{value:new Ot(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ae},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ae},anisotropyVector:{value:new mt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ae}}]),vertexShader:_e.meshphysical_vert,fragmentShader:_e.meshphysical_frag};var yc={r:0,b:0,g:0},Q1=new Ue,_p=new ae;_p.set(-1,0,0,0,1,0,0,0,1);function Z1(i,t,e,n,s,r){let a=new Ot(0),o=s===!0?0:1,l,c,h=null,u=0,d=null,m=new WeakMap,f=null;function x(P){let C=P.isScene===!0?P.background:null;if(C&&C.isTexture){let y=C.mapping;(y===as||y===Rs||y===Ga||y===Ha)&&P.backgroundBlurriness>0&&C.isPMREMTexture===!1?C=p(P):C=t.get(C)}return C}function p(P){let C=P.background,y=m.get(P);y===void 0&&(y={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){y.texture.removeEventListener("dispose",y.onTextureDispose),y.texture=null,y.renderTarget.dispose(),y.renderTarget=null}},m.set(P,y));let E=P.backgroundBlurriness;if(y.texture!==C||y.version!==C.pmremVersion||y.blurriness!==E){let w=C.image;if(!(w&&(C.isCubeTexture===!0?w.length===6&&w.includes(void 0)===!1:w.height>0)))return null;f===null&&(f=new Mu(i)),y.renderTarget=f.fromTexture(C,E,y.renderTarget),y.texture!==C&&(y.texture!==null&&y.texture.removeEventListener("dispose",y.onTextureDispose),C.addEventListener("dispose",y.onTextureDispose),y.texture=C),y.version=C.pmremVersion,y.blurriness=E}return y.renderTarget.texture}function g(P){let C=!1,y=x(P);y===null?S(a,o):y&&y.isColor&&(S(y,1),C=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||C)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function v(P,C){let y=x(C);y&&y.isCubeTexture?(c===void 0&&(c=new sn(new Ir(1,1,1),new jn({name:"BackgroundCubeMaterial",uniforms:$s(Gi.backgroundCube.uniforms),vertexShader:Gi.backgroundCube.vertexShader,fragmentShader:Gi.backgroundCube.fragmentShader,side:xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(E,w,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=y,c.material.uniforms.backgroundBlurriness.value=C.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Q1.makeRotationFromEuler(C.backgroundRotation)).transpose(),y.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(_p),c.material.toneMapped=Re.getTransfer(y.colorSpace)!==Be,(h!==y||u!==y.version||d!==i.toneMapping)&&(c.material.needsUpdate=!0,h=y,u=y.version,d=i.toneMapping),c.layers.enableAll(),P.unshift(c,c.geometry,c.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new sn(new qs(2,2),new jn({name:"BackgroundMaterial",uniforms:$s(Gi.background.uniforms),vertexShader:Gi.background.vertexShader,fragmentShader:Gi.background.fragmentShader,side:Es,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=C.backgroundIntensity,l.material.toneMapped=Re.getTransfer(y.colorSpace)!==Be,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||u!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=y,u=y.version,d=i.toneMapping),l.layers.enableAll(),P.unshift(l,l.geometry,l.material,0,0,null))}function S(P,C){P.getRGB(yc,hu(i)),e.buffers.color.setClear(yc.r,yc.g,yc.b,C,r)}function b(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),m=new WeakMap,f!==null&&(f.dispose(),f=null)}return{getClearColor:function(){return a},setClearColor:function(P,C=1){a.set(P),o=C,S(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(P){o=P,S(a,o)},render:g,addToRenderList:v,dispose:b}}function J1(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=d(null),r=s,a=!1;function o(R,D,L,U,k){let q=!1,V=u(R,U,L,D);r!==V&&(r=V,c(r.object)),q=m(R,U,L,k),q&&f(R,U,L,k),k!==null&&t.update(k,i.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,b(R,D,L,U),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function l(){return i.createVertexArray()}function c(R){return i.bindVertexArray(R)}function h(R){return i.deleteVertexArray(R)}function u(R,D,L,U){let k=U.wireframe===!0,q=n[D.id];q===void 0&&(q={},n[D.id]=q);let V=R.isInstancedMesh===!0?R.id:0,J=q[V];J===void 0&&(J={},q[V]=J);let X=J[L.id];X===void 0&&(X={},J[L.id]=X);let tt=X[k];return tt===void 0&&(tt=d(l()),X[k]=tt),tt}function d(R){let D=[],L=[],U=[];for(let k=0;k<e;k++)D[k]=0,L[k]=0,U[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:D,enabledAttributes:L,attributeDivisors:U,object:R,attributes:{},index:null}}function m(R,D,L,U){let k=r.attributes,q=D.attributes,V=0,J=L.getAttributes();for(let X in J)if(J[X].location>=0){let pt=k[X],Lt=q[X];if(Lt===void 0&&(X==="instanceMatrix"&&R.instanceMatrix&&(Lt=R.instanceMatrix),X==="instanceColor"&&R.instanceColor&&(Lt=R.instanceColor)),pt===void 0||pt.attribute!==Lt||Lt&&pt.data!==Lt.data)return!0;V++}return r.attributesNum!==V||r.index!==U}function f(R,D,L,U){let k={},q=D.attributes,V=0,J=L.getAttributes();for(let X in J)if(J[X].location>=0){let pt=q[X];pt===void 0&&(X==="instanceMatrix"&&R.instanceMatrix&&(pt=R.instanceMatrix),X==="instanceColor"&&R.instanceColor&&(pt=R.instanceColor));let Lt={};Lt.attribute=pt,pt&&pt.data&&(Lt.data=pt.data),k[X]=Lt,V++}r.attributes=k,r.attributesNum=V,r.index=U}function x(){let R=r.newAttributes;for(let D=0,L=R.length;D<L;D++)R[D]=0}function p(R){g(R,0)}function g(R,D){let L=r.newAttributes,U=r.enabledAttributes,k=r.attributeDivisors;L[R]=1,U[R]===0&&(i.enableVertexAttribArray(R),U[R]=1),k[R]!==D&&(i.vertexAttribDivisor(R,D),k[R]=D)}function v(){let R=r.newAttributes,D=r.enabledAttributes;for(let L=0,U=D.length;L<U;L++)D[L]!==R[L]&&(i.disableVertexAttribArray(L),D[L]=0)}function S(R,D,L,U,k,q,V){V===!0?i.vertexAttribIPointer(R,D,L,k,q):i.vertexAttribPointer(R,D,L,U,k,q)}function b(R,D,L,U){x();let k=U.attributes,q=L.getAttributes(),V=D.defaultAttributeValues;for(let J in q){let X=q[J];if(X.location>=0){let tt=k[J];if(tt===void 0&&(J==="instanceMatrix"&&R.instanceMatrix&&(tt=R.instanceMatrix),J==="instanceColor"&&R.instanceColor&&(tt=R.instanceColor)),tt!==void 0){let pt=tt.normalized,Lt=tt.itemSize,te=t.get(tt);if(te===void 0)continue;let K=te.buffer,Et=te.type,Ft=te.bytesPerElement,Yt=Et===i.INT||Et===i.UNSIGNED_INT||tt.gpuType===Nl;if(tt.isInterleavedBufferAttribute){let Rt=tt.data,Qt=Rt.isInterleavedBuffer===!0?Rt.stride:Rt.itemSize,qe=tt.offset;if(Rt.isInstancedInterleavedBuffer||Rt.isInstancedBufferAttribute){for(let Kt=0;Kt<X.locationSize;Kt++)g(X.location+Kt,Rt.meshPerAttribute);R.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=Rt.meshPerAttribute*Rt.count)}else for(let Kt=0;Kt<X.locationSize;Kt++)p(X.location+Kt);i.bindBuffer(i.ARRAY_BUFFER,K);for(let Kt=0;Kt<X.locationSize;Kt++)S(X.location+Kt,Lt/X.locationSize,Et,pt,Qt*Ft,(qe+Lt/X.locationSize*Kt)*Ft,Yt)}else{if(tt.isInstancedBufferAttribute){for(let Rt=0;Rt<X.locationSize;Rt++)g(X.location+Rt,tt.meshPerAttribute);R.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let Rt=0;Rt<X.locationSize;Rt++)p(X.location+Rt);i.bindBuffer(i.ARRAY_BUFFER,K);for(let Rt=0;Rt<X.locationSize;Rt++)S(X.location+Rt,Lt/X.locationSize,Et,pt,Lt*Ft,Lt/X.locationSize*Rt*Ft,Yt)}}else if(V!==void 0){let pt=V[J];if(pt!==void 0)switch(pt.length){case 2:i.vertexAttrib2fv(X.location,pt);break;case 3:i.vertexAttrib3fv(X.location,pt);break;case 4:i.vertexAttrib4fv(X.location,pt);break;default:i.vertexAttrib1fv(X.location,pt)}}}}v()}function P(){w();for(let R in n){let D=n[R];for(let L in D){let U=D[L];for(let k in U){let q=U[k];for(let V in q)h(q[V].object),delete q[V];delete U[k]}}delete n[R]}}function C(R){if(n[R.id]===void 0)return;let D=n[R.id];for(let L in D){let U=D[L];for(let k in U){let q=U[k];for(let V in q)h(q[V].object),delete q[V];delete U[k]}}delete n[R.id]}function y(R){for(let D in n){let L=n[D];for(let U in L){let k=L[U];if(k[R.id]===void 0)continue;let q=k[R.id];for(let V in q)h(q[V].object),delete q[V];delete k[R.id]}}}function E(R){for(let D in n){let L=n[D],U=R.isInstancedMesh===!0?R.id:0,k=L[U];if(k!==void 0){for(let q in k){let V=k[q];for(let J in V)h(V[J].object),delete V[J];delete k[q]}delete L[U],Object.keys(L).length===0&&delete n[D]}}}function w(){M(),a=!0,r!==s&&(r=s,c(r.object))}function M(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:w,resetDefaultState:M,dispose:P,releaseStatesOfGeometry:C,releaseStatesOfObject:E,releaseStatesOfProgram:y,initAttributes:x,enableAttribute:p,disableUnusedAttributes:v}}function K1(i,t,e){let n;function s(l){n=l}function r(l,c){i.drawArrays(n,l,c),e.update(c,n,1)}function a(l,c,h){h!==0&&(i.drawArraysInstanced(n,l,c,h),e.update(c,n,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let m=0;m<h;m++)d+=c[m];e.update(d,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function $1(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let y=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(y.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(y){return!(y!==bi&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(y){let E=y===Si&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(y!==Hn&&y!==ei&&!E&&n.convert(y)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function l(y){if(y==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";y="mediump"}return y==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(ee("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),d=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&ee("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&ee("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let m=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),f=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),g=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),S=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),P=i.getParameter(i.MAX_SAMPLES),C=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:m,maxVertexTextures:f,maxTextureSize:x,maxCubemapSize:p,maxAttributes:g,maxVertexUniforms:v,maxVaryings:S,maxFragmentUniforms:b,maxSamples:P,samples:C}}function j1(i){let t=this,e=null,n=0,s=!1,r=!1,a=new _i,o=new ae,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let m=u.length!==0||d||n!==0||s;return s=d,n=u.length,m},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){e=h(u,d,0)},this.setState=function(u,d,m){let f=u.clippingPlanes,x=u.clipIntersection,p=u.clipShadows,g=i.get(u);if(!s||f===null||f.length===0||r&&!p)r?h(null):c();else{let v=r?0:n,S=v*4,b=g.clippingState||null;l.value=b,b=h(f,d,S,m);for(let P=0;P!==S;++P)b[P]=e[P];g.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,d,m,f){let x=u!==null?u.length:0,p=null;if(x!==0){if(p=l.value,f!==!0||p===null){let g=m+x*4,v=d.matrixWorldInverse;o.getNormalMatrix(v),(p===null||p.length<g)&&(p=new Float32Array(g));for(let S=0,b=m;S!==x;++S,b+=4)a.copy(u[S]).applyMatrix4(v,o),a.normal.toArray(p,b),p[b+3]=a.constant}l.value=p,l.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}var jd=256,t_=3,e_=20,yp=256,vp=16,n_=3,i_=new z,s_=new Ot,Vr=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Mc(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=i_}=r,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,m=l.autoClearDepth,f=l.autoClearStencil,x=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(t.background=l.getClearColor(s_));let p=new Ur(n,s,h);return p.position.copy(o),p.update(l,t),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=m,l.autoClearStencil=f,t.background=x,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(jd,_c(t))}_fromTexture(t,e){t.mapping===as||t.mapping===Rs?this._setSize(t.image.length===0?jd:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Sc(t,!1,!1),n=Math.log2(t)-t_;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Sc(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=r_(),this._integrationMaterial=a_());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/vp);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-n_)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(yp*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=o_());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),s.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function r_(){return Gr("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${yp}u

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
	`)}function a_(){return Gr("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:vp}},`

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
	`)}function o_(){return Gr("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${e_}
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
	`)}function l_(i){let t=new WeakMap,e=new WeakMap,n=null;function s(d,m=!1){return d==null?null:m?a(d):r(d)}function r(d){if(d&&d.isTexture){let m=d.mapping;if(m===Ga||m===Ha)if(t.has(d)){let f=t.get(d).texture;return o(f,d.mapping)}else{let f=d.image;if(f&&f.height>0){let x=new $a(f.height);return x.fromEquirectangularTexture(i,d),t.set(d,x),d.addEventListener("dispose",c),o(x.texture,d.mapping)}else return null}}return d}function a(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let m=d.mapping,f=m===Ga||m===Ha,x=m===as||m===Rs;if(f||x){let p=e.get(d),g=p!==void 0?p.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==g)return n===null&&(n=new Vr(i)),p=f?n.fromEquirectangular(d,p):n.fromCubemap(d,p),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),p.texture;if(p!==void 0)return p.texture;{let v=d.image;return f&&v&&v.height>0||x&&v&&l(v)?(n===null&&(n=new Vr(i)),p=f?n.fromEquirectangular(d):n.fromCubemap(d),p.texture.pmremVersion=d.pmremVersion,e.set(d,p),d.addEventListener("dispose",h),p.texture):null}}}return d}function o(d,m){return m===Ga?d.mapping=as:m===Ha&&(d.mapping=Rs),d}function l(d){let m=0,f=6;for(let x=0;x<f;x++)d[x]!==void 0&&m++;return m===f}function c(d){let m=d.target;m.removeEventListener("dispose",c);let f=t.get(m);f!==void 0&&(t.delete(m),f.dispose())}function h(d){let m=d.target;m.removeEventListener("dispose",h);let f=e.get(m);f!==void 0&&(e.delete(m),f.dispose())}function u(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:u}}function c_(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Ni("WebGLRenderer: "+n+" extension not supported."),s}}}function h_(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(f=>delete s[f]);function o(f){l(f.target)}function l(f){f.index!==null&&t.remove(f.index);for(let p in f.attributes)t.remove(f.attributes[p]);f.removeEventListener("dispose",o),delete s[f.id],a.unregister(f);let x=r.get(f);x&&(t.remove(x),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function c(f,x){return s[x.id]!==void 0||(x.addEventListener("dispose",o),s[x.id]=new WeakRef(x),a.register(x,x.id,x),e.memory.geometries++),x}function h(f){let x=f.attributes;for(let p in x)t.update(x[p],i.ARRAY_BUFFER)}function u(f){let x=f.index,p=f.attributes.position,g=0;if(p===void 0)return;let v=x!==null?x.count:p.count-1,S=p.count>=65535?ma:pa,b=new S(Math.ceil(v/3)*6,1),P=b.array;if(x!==null){let y=x.array;g=x.version;for(let E=0,w=0;E<v;E+=3){let M=y[E+0],R=y[E+1],D=y[E+2];P[w++]=M,P[w++]=R,P[w++]=R,P[w++]=D,P[w++]=D,P[w++]=M}}else{g=p.version;for(let y=0,E=0;y<v;y+=3){let w=y+0,M=y+1,R=y+2;P[E++]=w,P[E++]=M,P[E++]=M,P[E++]=R,P[E++]=R,P[E++]=w}}b.version=g;let C=r.get(f);C&&t.remove(C),r.set(f,b)}function d(f){let x=r.get(f);if(x){let p=f.index;p!==null&&x.version<p.version&&u(f)}else u(f);return r.get(f)}function m(){for(let f in s){let x=s[f].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:d,dispose:m}}function u_(i,t,e){let n;function s(u){n=u}let r,a;function o(u){r=u.type,a=u.bytesPerElement}function l(u,d){i.drawElements(n,d,r,u*a),e.update(d,n,1)}function c(u,d,m){m!==0&&(i.drawElementsInstanced(n,d,r,u*a,m),e.update(d,n,m))}function h(u,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,m);let x=0;for(let p=0;p<m;p++)x+=d[p];e.update(x,n,1)}this.setMode=s,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function f_(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:jt("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function d_(i,t,e){let n=new WeakMap,s=new We;function r(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(o);if(d===void 0||d.count!==u){let w=function(){y.dispose(),n.delete(o),o.removeEventListener("dispose",w)};d!==void 0&&d.texture.dispose();let m=o.morphAttributes.position!==void 0,f=o.morphAttributes.normal!==void 0,x=o.morphAttributes.color!==void 0,p=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],v=o.morphAttributes.color||[],S=0;m===!0&&(S=1),f===!0&&(S=2),x===!0&&(S=3);let b=o.attributes.position.count*S,P=1;b>t.maxTextureSize&&(P=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let C=new Float32Array(b*P*4*u),y=new ua(C,b,P,u);y.type=ei,y.needsUpdate=!0;let E=S*4;for(let M=0;M<u;M++){let R=p[M],D=g[M],L=v[M],U=b*P*4*M;for(let k=0;k<R.count;k++){let q=k*E;m===!0&&(s.fromBufferAttribute(R,k),C[U+q+0]=s.x,C[U+q+1]=s.y,C[U+q+2]=s.z,C[U+q+3]=0),f===!0&&(s.fromBufferAttribute(D,k),C[U+q+4]=s.x,C[U+q+5]=s.y,C[U+q+6]=s.z,C[U+q+7]=0),x===!0&&(s.fromBufferAttribute(L,k),C[U+q+8]=s.x,C[U+q+9]=s.y,C[U+q+10]=s.z,C[U+q+11]=L.itemSize===4?s.w:1)}}d={count:u,texture:y,size:new mt(b,P)},n.set(o,d),o.addEventListener("dispose",w)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let m=0;for(let x=0;x<c.length;x++)m+=c[x];let f=o.morphTargetsRelative?1:1-m;l.getUniforms().setValue(i,"morphTargetBaseInfluence",f),l.getUniforms().setValue(i,"morphTargetInfluences",c)}l.getUniforms().setValue(i,"morphTargetsTexture",d.texture,e),l.getUniforms().setValue(i,"morphTargetsTextureSize",d.size)}return{update:r}}function p_(i,t,e,n,s){let r=new WeakMap;function a(c){let h=s.render.frame,u=c.geometry,d=t.get(c,u);if(r.get(d)!==h&&(t.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let m=c.skeleton;r.get(m)!==h&&(m.update(),r.set(m,h))}return d}function o(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var m_={[Hh]:"LINEAR_TONE_MAPPING",[Wh]:"REINHARD_TONE_MAPPING",[Xh]:"CINEON_TONE_MAPPING",[qh]:"ACES_FILMIC_TONE_MAPPING",[Qh]:"AGX_TONE_MAPPING",[Va]:"NEUTRAL_TONE_MAPPING",[Yh]:"CUSTOM_TONE_MAPPING"};function g_(i,t,e,n,s,r){let a=new Jn(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Kn;h.setAttribute("position",new Ze([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Ze([0,2,0,0,2,0],2));let u=new gl({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new sn(h,u),m=new Fa(-1,1,1,-1,0,1),f=null,x=null,p=!1,g,v=null,S=[],b=!1,P=performance.now();this.setSize=function(C,y){a.setSize(C,y),o!==null&&o.setSize(C,y),l!==null&&l.setSize(C,y);for(let E=0;E<S.length;E++){let w=S[E];w.setSize&&w.setSize(C,y)}},this.setEffects=function(C){S=C,b=S.length>0&&S[0].isRenderPass===!0;let y=a.width,E=a.height;S.length>0&&o===null&&(o=new Jn(y,E,{type:Si,depthBuffer:!1,stencilBuffer:!1}),l=new Jn(y,E,{type:Si,depthBuffer:!1,stencilBuffer:!1}));let w=s===!0&&S.some(M=>M.needsDepthTexture===!0);w!==(a.depthTexture!==null)&&(w===!0&&c===null&&(c=new ss(y,E),r===!0&&(c.format=ki,c.type=Ks)),a.dispose(),a.depthTexture=w?c:null,a.resolveDepthBuffer=w,a.storeMultisampledDepthBuffer=w);for(let M=0;M<S.length;M++){let R=S[M];R.setSize&&R.setSize(y,E),w&&R.needsDepthTexture===!0&&R.setDepthTexture&&R.setDepthTexture(c)}},this.begin=function(C,y){if(p||C.toneMapping===zi&&S.length===0)return!1;if(v=y,y!==null){let E=y.width,w=y.height;(a.width!==E||a.height!==w)&&this.setSize(E,w)}return b===!1&&C.setRenderTarget(a),g=C.toneMapping,C.toneMapping=zi,!0},this.hasRenderPass=function(){return b},this.end=function(C){C.toneMapping=g,p=!0;let y=performance.now(),E=(y-P)/1e3;P=y;let w=a,M=o;for(let R=0;R<S.length;R++){let D=S[R];D.enabled!==!1&&(D.render(C,M,w,E),D.needsSwap!==!1&&(w=M,M=M===o?l:o))}if(f!==C.outputColorSpace||x!==C.toneMapping){f=C.outputColorSpace,x=C.toneMapping,u.defines={},Re.getTransfer(f)===Be&&(u.defines.SRGB_TRANSFER="");let R=m_[x];R&&(u.defines[R]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=w.texture,C.setRenderTarget(v),C.render(d,m),v=null,p=!1},this.isCompositing=function(){return p},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Mp=new Gn,Sp=new ss(1,1),bp=new va(1),wp=new ua,Tp=new ll,Ap=new ya,tp=[],ep=[],np=new Float32Array(16),ip=new Float32Array(9),sp=new Float32Array(4);function Hr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=tp[s];if(r===void 0&&(r=new Float32Array(s),tp[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function fn(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function dn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function wc(i,t){let e=ep[t];e===void 0&&(e=new Int32Array(t),ep[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function x_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function __(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fn(e,t))return;i.uniform2fv(this.addr,t),dn(e,t)}}function y_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(fn(e,t))return;i.uniform3fv(this.addr,t),dn(e,t)}}function v_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fn(e,t))return;i.uniform4fv(this.addr,t),dn(e,t)}}function M_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(fn(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),dn(e,t)}else{if(fn(e,n))return;sp.set(n),i.uniformMatrix2fv(this.addr,!1,sp),dn(e,n)}}function S_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(fn(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),dn(e,t)}else{if(fn(e,n))return;ip.set(n),i.uniformMatrix3fv(this.addr,!1,ip),dn(e,n)}}function b_(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(fn(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),dn(e,t)}else{if(fn(e,n))return;np.set(n),i.uniformMatrix4fv(this.addr,!1,np),dn(e,n)}}function w_(i,t){let e=this.cache;t=Number(t),e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function T_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fn(e,t))return;i.uniform2iv(this.addr,t),dn(e,t)}}function A_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fn(e,t))return;i.uniform3iv(this.addr,t),dn(e,t)}}function E_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fn(e,t))return;i.uniform4iv(this.addr,t),dn(e,t)}}function R_(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function C_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fn(e,t))return;i.uniform2uiv(this.addr,t),dn(e,t)}}function P_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fn(e,t))return;i.uniform3uiv(this.addr,t),dn(e,t)}}function I_(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fn(e,t))return;i.uniform4uiv(this.addr,t),dn(e,t)}}function Tc(i){return i.version===0&&(i.compareFunction=ru,i.needsUpdate=!0),i}function L_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Tc(Sp):r=Mp,e.setTexture2D(t||r,s)}function D_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Tp,s)}function N_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Tc(bp):r=Ap,e.setTextureCube(t||r,s)}function U_(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||wp,s)}function F_(i){switch(i){case 5126:return x_;case 35664:return __;case 35665:return y_;case 35666:return v_;case 35674:return M_;case 35675:return S_;case 35676:return b_;case 5124:case 35670:return w_;case 35667:case 35671:return T_;case 35668:case 35672:return A_;case 35669:case 35673:return E_;case 5125:return R_;case 36294:return C_;case 36295:return P_;case 36296:return I_;case 35678:case 36198:case 36298:case 36306:case 35682:return L_;case 35679:case 36299:case 36307:return D_;case 35680:case 36300:case 36308:case 36293:return N_;case 36289:case 36303:case 36311:case 36292:return U_}}function O_(i,t){i.uniform1fv(this.addr,t)}function B_(i,t){let e=Hr(t,this.size,2);i.uniform2fv(this.addr,e)}function z_(i,t){let e=Hr(t,this.size,3);i.uniform3fv(this.addr,e)}function k_(i,t){let e=Hr(t,this.size,4);i.uniform4fv(this.addr,e)}function V_(i,t){let e=Hr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function G_(i,t){let e=Hr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function H_(i,t){let e=Hr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function W_(i,t){i.uniform1iv(this.addr,t)}function X_(i,t){i.uniform2iv(this.addr,t)}function q_(i,t){i.uniform3iv(this.addr,t)}function Y_(i,t){i.uniform4iv(this.addr,t)}function Q_(i,t){i.uniform1uiv(this.addr,t)}function Z_(i,t){i.uniform2uiv(this.addr,t)}function J_(i,t){i.uniform3uiv(this.addr,t)}function K_(i,t){i.uniform4uiv(this.addr,t)}function $_(i,t,e){let n=this.cache,s=t.length,r=wc(e,s);fn(n,r)||(i.uniform1iv(this.addr,r),dn(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Tc(Sp):a=Mp;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function j_(i,t,e){let n=this.cache,s=t.length,r=wc(e,s);fn(n,r)||(i.uniform1iv(this.addr,r),dn(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Tp,r[a])}function ty(i,t,e){let n=this.cache,s=t.length,r=wc(e,s);fn(n,r)||(i.uniform1iv(this.addr,r),dn(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Tc(bp):a=Ap;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function ey(i,t,e){let n=this.cache,s=t.length,r=wc(e,s);fn(n,r)||(i.uniform1iv(this.addr,r),dn(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||wp,r[a])}function ny(i){switch(i){case 5126:return O_;case 35664:return B_;case 35665:return z_;case 35666:return k_;case 35674:return V_;case 35675:return G_;case 35676:return H_;case 5124:case 35670:return W_;case 35667:case 35671:return X_;case 35668:case 35672:return q_;case 35669:case 35673:return Y_;case 5125:return Q_;case 36294:return Z_;case 36295:return J_;case 36296:return K_;case 35678:case 36198:case 36298:case 36306:case 35682:return $_;case 35679:case 36299:case 36307:return j_;case 35680:case 36300:case 36308:case 36293:return ty;case 36289:case 36303:case 36311:case 36292:return ey}}var Su=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=F_(e.type)}},bu=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=ny(e.type)}},wu=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},yu=/(\w+)(\])?(\[|\.)?/g;function rp(i,t){i.seq.push(t),i.map[t.id]=t}function iy(i,t,e){let n=i.name,s=n.length;for(yu.lastIndex=0;;){let r=yu.exec(n),a=yu.lastIndex,o=r[1],l=r[2]==="]",c=r[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===s){rp(e,c===void 0?new Su(o,i,t):new bu(o,i,t));break}else{let u=e.map[o];u===void 0&&(u=new wu(o),rp(e,u)),e=u}}}var kr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);iy(o,l,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],l=n[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function ap(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var sy=37297,ry=0;function ay(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var op=new ae;function oy(i){Re._getMatrix(op,Re.workingColorSpace,i);let t=`mat3( ${op.elements.map(e=>e.toFixed(4))} )`;switch(Re.getTransfer(i)){case ca:return[t,"LinearTransferOETF"];case Be:return[t,"sRGBTransferOETF"];default:return ee("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function lp(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+ay(i.getShaderSource(t),o)}else return r}function ly(i,t){let e=oy(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var cy={[Hh]:"Linear",[Wh]:"Reinhard",[Xh]:"Cineon",[qh]:"ACESFilmic",[Qh]:"AgX",[Va]:"Neutral",[Yh]:"Custom"};function hy(i,t){let e=cy[t];return e===void 0?(ee("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var vc=new z;function uy(){Re.getLuminanceCoefficients(vc);let i=vc.x.toFixed(4),t=vc.y.toFixed(4),e=vc.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function fy(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Ka).join(`
`)}function dy(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function py(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function Ka(i){return i!==""}function cp(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function hp(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var my=/^[ \t]*#include +<([\w\d./]+)>/gm;function Tu(i){return i.replace(my,gy)}function gy(i,t){let e=_e[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Tu(e)}var xy=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function up(i){return i.replace(xy,_y)}function _y(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function fp(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}var yy={[Ys]:"SHADOWMAP_TYPE_PCF",[Fr]:"SHADOWMAP_TYPE_VSM"};function vy(i){return yy[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var My={[Rs]:"ENVMAP_MODE_REFRACTION"};function Sy(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":My[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var by={[Gh]:"ENVMAP_BLENDING_MULTIPLY",[Ad]:"ENVMAP_BLENDING_MIX",[Ed]:"ENVMAP_BLENDING_ADD"};function wy(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":by[i.combine]||"ENVMAP_BLENDING_NONE"}function Ty(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,l=vy(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Sy(e),u=wy(e),d=fy(e),m=dy(r),f=s.createProgram(),x,p,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(x=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ka).join(`
`),x.length>0&&(x+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Ka).join(`
`),p.length>0&&(p+=`
`)):(x=[fp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Ka).join(`
`),p=[fp(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==zi?"#define TONE_MAPPING":"",e.toneMapping!==zi?_e.tonemapping_pars_fragment:"",e.toneMapping!==zi?hy("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",_e.colorspace_pars_fragment,ly("linearToOutputTexel",e.outputColorSpace),uy(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Ka).join(`
`)),a=Tu(a),a=cp(a,e),a=hp(a,e),o=Tu(o),o=cp(o,e),o=hp(o,e),a=up(a),o=up(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,x=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,p=["#define varying in",e.glslVersion===au?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===au?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let v=g+x+a,S=g+p+o,b=ap(s,s.VERTEX_SHADER,v),P=ap(s,s.FRAGMENT_SHADER,S);s.attachShader(f,b),s.attachShader(f,P),e.index0AttributeName!==void 0?s.bindAttribLocation(f,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(f,0,"position"),s.linkProgram(f);function C(M){if(i.debug.checkShaderErrors){let R=s.getProgramInfoLog(f)||"",D=s.getShaderInfoLog(b)||"",L=s.getShaderInfoLog(P)||"",U=R.trim(),k=D.trim(),q=L.trim(),V=!0,J=!0;if(s.getProgramParameter(f,s.LINK_STATUS)===!1)if(V=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,f,b,P);else{let X=lp(s,b,"vertex"),tt=lp(s,P,"fragment");jt("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(f,s.VALIDATE_STATUS)+`

Material Name: `+M.name+`
Material Type: `+M.type+`

Program Info Log: `+U+`
`+X+`
`+tt)}else U!==""?ee("WebGLProgram: Program Info Log:",U):(k===""||q==="")&&(J=!1);J&&(M.diagnostics={runnable:V,programLog:U,vertexShader:{log:k,prefix:x},fragmentShader:{log:q,prefix:p}})}s.deleteShader(b),s.deleteShader(P),y=new kr(s,f),E=py(s,f)}let y;this.getUniforms=function(){return y===void 0&&C(this),y};let E;this.getAttributes=function(){return E===void 0&&C(this),E};let w=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return w===!1&&(w=s.getProgramParameter(f,sy)),w},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(f),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ry++,this.cacheKey=t,this.usedTimes=1,this.program=f,this.vertexShader=b,this.fragmentShader=P,this}var Ay=0,Au=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Eu(t),e.set(t,n)),n}},Eu=class{constructor(t){this.id=Ay++,this.code=t,this.usedTimes=0}};function Ey(i){return i===Cs||i===Qa||i===Za}function Ry(i,t,e,n,s,r){let a=new Cr,o=new Au,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function m(y){return l.add(y),y===0?"uv":`uv${y}`}function f(y,E,w,M,R,D){let L=M.fog,U=R.geometry,k=y.isMeshStandardMaterial||y.isMeshLambertMaterial||y.isMeshPhongMaterial?M.environment:null,q=y.isMeshStandardMaterial||y.isMeshLambertMaterial&&!y.envMap||y.isMeshPhongMaterial&&!y.envMap,V=t.get(y.envMap||k,q),J=d[y.type],X=n.precision;y.precision!==null&&(X=n.getMaxPrecision(y.precision),X!==y.precision&&ee("WebGLProgram.getParameters:",y.precision,"not supported, using",X,"instead."));let tt=U.morphAttributes.position||U.morphAttributes.normal||U.morphAttributes.color,pt=tt!==void 0?tt.length:0,Lt=0;U.morphAttributes.position!==void 0&&(Lt=1),U.morphAttributes.normal!==void 0&&(Lt=2),U.morphAttributes.color!==void 0&&(Lt=3);let te,K,Et,Ft;if(J){let Pt=Gi[J];te=Pt.vertexShader,K=Pt.fragmentShader}else{te=y.vertexShader,K=y.fragmentShader;let Pt=o.getVertexShaderStage(y),ge=o.getFragmentShaderStage(y);o.update(y,Pt,ge),Et=Pt.id,Ft=ge.id}let Yt=i.getRenderTarget(),Rt=i.state.buffers.depth.getReversed(),Qt=R.isInstancedMesh===!0,qe=R.isBatchedMesh===!0,Kt=!!y.map,ye=!!y.matcap,Ce=!!V,st=Ce&&V.isPMREMTexture===!0,_t=!!y.aoMap,ft=!!y.lightMap,Ut=!!y.bumpMap&&y.wireframe===!1,Tt=!!y.normalMap,ce=!!y.displacementMap,Wt=!!y.emissiveMap,ve=!!y.metalnessMap,Ae=!!y.roughnessMap,De=y.anisotropy>0,O=y.clearcoat>0,rn=y.diffuseRoughness>0,Me=y.dispersion>0,Ve=y.retroreflectivity>0,gt=y.iridescence>0,en=y.sheen>0,$t=y.transmission>0,oe=De&&!!y.anisotropyMap,I=O&&!!y.clearcoatMap,T=O&&!!y.clearcoatNormalMap,G=O&&!!y.clearcoatRoughnessMap,at=rn&&!!y.diffuseRoughnessMap,et=gt&&!!y.iridescenceMap,xt=gt&&!!y.iridescenceThicknessMap,St=en&&!!y.sheenColorMap,$=en&&!!y.sheenRoughnessMap,j=!!y.specularMap,yt=!!y.specularColorMap,Bt=!!y.specularIntensityMap,N=$t&&!!y.transmissionMap,Q=$t&&!!y.thicknessMap,ot=!!y.gradientMap,ut=!!y.alphaMap,At=y.alphaTest>0,Ct=!!y.alphaHash,ne=!!y.extensions,lt=zi;y.toneMapped&&(Yt===null||Yt.isXRRenderTarget===!0)&&(lt=i.toneMapping);let me=st?V.isCompressedCubeTexture?V.image[0].mipmaps:V.mipmaps:null,Ht={shaderID:J,shaderType:y.type,shaderName:y.name,vertexShader:te,fragmentShader:K,defines:y.defines,customVertexShaderID:Et,customFragmentShaderID:Ft,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:X,batching:qe,batchingColor:qe&&R._colorsTexture!==null,instancing:Qt,instancingColor:Qt&&R.instanceColor!==null,instancingMorph:Qt&&R.morphTexture!==null,outputColorSpace:Yt===null?i.outputColorSpace:Yt.isXRRenderTarget===!0?Yt.texture.colorSpace:Re.workingColorSpace,alphaToCoverage:!!y.alphaToCoverage,map:Kt,matcap:ye,envMap:Ce,envMapMode:Ce&&V.mapping,envMapPMREM:st,envMapMaxLod:st?me.length-1:null,envMapSize:st?me[0].width:null,aoMap:_t,lightMap:ft,bumpMap:Ut,normalMap:Tt,displacementMap:ce,emissiveMap:Wt,normalMapObjectSpace:Tt&&y.normalMapType===Pd,normalMapTangentSpace:Tt&&y.normalMapType===xc,packedNormalMap:Tt&&y.normalMapType===xc&&Ey(y.normalMap.format),metalnessMap:ve,roughnessMap:Ae,anisotropy:De,anisotropyMap:oe,clearcoat:O,clearcoatMap:I,clearcoatNormalMap:T,clearcoatRoughnessMap:G,diffuseRoughness:rn,diffuseRoughnessMap:at,dispersion:Me,retroreflection:Ve,iridescence:gt,iridescenceMap:et,iridescenceThicknessMap:xt,sheen:en,sheenColorMap:St,sheenRoughnessMap:$,specularMap:j,specularColorMap:yt,specularIntensityMap:Bt,transmission:$t,transmissionMap:N,thicknessMap:Q,gradientMap:ot,opaque:y.transparent===!1&&y.blending===Or&&y.alphaToCoverage===!1,alphaMap:ut,alphaTest:At,alphaHash:Ct,combine:y.combine,mapUv:Kt&&m(y.map.channel),aoMapUv:_t&&m(y.aoMap.channel),lightMapUv:ft&&m(y.lightMap.channel),bumpMapUv:Ut&&m(y.bumpMap.channel),normalMapUv:Tt&&m(y.normalMap.channel),displacementMapUv:ce&&m(y.displacementMap.channel),emissiveMapUv:Wt&&m(y.emissiveMap.channel),metalnessMapUv:ve&&m(y.metalnessMap.channel),roughnessMapUv:Ae&&m(y.roughnessMap.channel),anisotropyMapUv:oe&&m(y.anisotropyMap.channel),clearcoatMapUv:I&&m(y.clearcoatMap.channel),clearcoatNormalMapUv:T&&m(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&m(y.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:at&&m(y.diffuseRoughnessMap.channel),iridescenceMapUv:et&&m(y.iridescenceMap.channel),iridescenceThicknessMapUv:xt&&m(y.iridescenceThicknessMap.channel),sheenColorMapUv:St&&m(y.sheenColorMap.channel),sheenRoughnessMapUv:$&&m(y.sheenRoughnessMap.channel),specularMapUv:j&&m(y.specularMap.channel),specularColorMapUv:yt&&m(y.specularColorMap.channel),specularIntensityMapUv:Bt&&m(y.specularIntensityMap.channel),transmissionMapUv:N&&m(y.transmissionMap.channel),thicknessMapUv:Q&&m(y.thicknessMap.channel),alphaMapUv:ut&&m(y.alphaMap.channel),vertexTangents:!!U.attributes.tangent&&(Tt||De),vertexNormals:!!U.attributes.normal,vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!U.attributes.color&&U.attributes.color.itemSize===4,pointsUvs:R.isPoints===!0&&!!U.attributes.uv&&(Kt||ut),fog:!!L,useFog:y.fog===!0,fogExp2:!!L&&L.isFogExp2,flatShading:y.wireframe===!1&&(y.flatShading===!0||U.attributes.normal===void 0&&Tt===!1&&(y.isMeshLambertMaterial||y.isMeshPhongMaterial||y.isMeshStandardMaterial||y.isMeshPhysicalMaterial)),sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Rt,skinning:R.isSkinnedMesh===!0,hasPositionAttribute:U.attributes.position!==void 0,morphTargets:U.morphAttributes.position!==void 0,morphNormals:U.morphAttributes.normal!==void 0,morphColors:U.morphAttributes.color!==void 0,morphTargetsCount:pt,morphTextureStride:Lt,numSunLights:E.sun.length,numDirLights:E.directional.length,numPointLights:E.point.length,numSpotLights:E.spot.length,numSpotLightMaps:E.spotLightMap.length,numRectAreaLights:E.rectArea.length,numHemiLights:E.hemi.length,numSunLightShadows:E.sunShadowMap.length,numDirLightShadows:E.directionalShadowMap.length,numPointLightShadows:E.pointShadowMap.length,numSpotLightShadows:E.spotShadowMap.length,numSpotLightShadowsWithMaps:E.numSpotLightShadowsWithMaps,numLightProbeGrids:D.filter(Pt=>Pt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&w.length>0,shadowMapType:i.shadowMap.type,toneMapping:lt,decodeVideoTexture:Kt&&y.map.isVideoTexture===!0&&Re.getTransfer(y.map.colorSpace)===Be,decodeVideoTextureEmissive:Wt&&y.emissiveMap.isVideoTexture===!0&&Re.getTransfer(y.emissiveMap.colorSpace)===Be,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Bi,flipSided:y.side===xn,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:ne&&y.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(ne&&y.extensions.multiDraw===!0||qe)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Ht.vertexUv1s=l.has(1),Ht.vertexUv2s=l.has(2),Ht.vertexUv3s=l.has(3),l.clear(),Ht}function x(y){let E=[];if(y.shaderID?E.push(y.shaderID):(E.push(y.customVertexShaderID),E.push(y.customFragmentShaderID)),y.defines!==void 0)for(let w in y.defines)E.push(w),E.push(y.defines[w]);return y.isRawShaderMaterial===!1&&(p(E,y),g(E,y)),E.push(y.customProgramCacheKey),E.join()}function p(y,E){y.push(E.precision),y.push(E.outputColorSpace),y.push(E.envMapMode),y.push(E.envMapPMREM),y.push(E.envMapMaxLod),y.push(E.envMapSize),y.push(E.mapUv),y.push(E.alphaMapUv),y.push(E.lightMapUv),y.push(E.aoMapUv),y.push(E.bumpMapUv),y.push(E.normalMapUv),y.push(E.displacementMapUv),y.push(E.emissiveMapUv),y.push(E.metalnessMapUv),y.push(E.roughnessMapUv),y.push(E.anisotropyMapUv),y.push(E.clearcoatMapUv),y.push(E.clearcoatNormalMapUv),y.push(E.clearcoatRoughnessMapUv),y.push(E.diffuseRoughnessMapUv),y.push(E.iridescenceMapUv),y.push(E.iridescenceThicknessMapUv),y.push(E.sheenColorMapUv),y.push(E.sheenRoughnessMapUv),y.push(E.specularMapUv),y.push(E.specularColorMapUv),y.push(E.specularIntensityMapUv),y.push(E.transmissionMapUv),y.push(E.thicknessMapUv),y.push(E.combine),y.push(E.fogExp2),y.push(E.sizeAttenuation),y.push(E.morphTargetsCount),y.push(E.numSunLights),y.push(E.numDirLights),y.push(E.numPointLights),y.push(E.numSpotLights),y.push(E.numSpotLightMaps),y.push(E.numHemiLights),y.push(E.numRectAreaLights),y.push(E.numSunLightShadows),y.push(E.numDirLightShadows),y.push(E.numPointLightShadows),y.push(E.numSpotLightShadows),y.push(E.numSpotLightShadowsWithMaps),y.push(E.numLightProbeGrids),y.push(E.shadowMapType),y.push(E.toneMapping),y.push(E.numClippingPlanes),y.push(E.numClipIntersection),y.push(E.depthPacking)}function g(y,E){a.disableAll(),E.instancing&&a.enable(0),E.instancingColor&&a.enable(1),E.instancingMorph&&a.enable(2),E.matcap&&a.enable(3),E.envMap&&a.enable(4),E.normalMapObjectSpace&&a.enable(5),E.normalMapTangentSpace&&a.enable(6),E.clearcoat&&a.enable(7),E.iridescence&&a.enable(8),E.alphaTest&&a.enable(9),E.vertexColors&&a.enable(10),E.vertexAlphas&&a.enable(11),E.vertexUv1s&&a.enable(12),E.vertexUv2s&&a.enable(13),E.vertexUv3s&&a.enable(14),E.vertexTangents&&a.enable(15),E.anisotropy&&a.enable(16),E.alphaHash&&a.enable(17),E.batching&&a.enable(18),E.dispersion&&a.enable(19),E.retroreflection&&a.enable(24),E.diffuseRoughness&&a.enable(25),E.batchingColor&&a.enable(20),E.gradientMap&&a.enable(21),E.packedNormalMap&&a.enable(22),E.vertexNormals&&a.enable(23),y.push(a.mask),a.disableAll(),E.fog&&a.enable(0),E.useFog&&a.enable(1),E.flatShading&&a.enable(2),E.logarithmicDepthBuffer&&a.enable(3),E.reversedDepthBuffer&&a.enable(4),E.skinning&&a.enable(5),E.morphTargets&&a.enable(6),E.morphNormals&&a.enable(7),E.morphColors&&a.enable(8),E.premultipliedAlpha&&a.enable(9),E.shadowMapEnabled&&a.enable(10),E.doubleSided&&a.enable(11),E.flipSided&&a.enable(12),E.useDepthPacking&&a.enable(13),E.dithering&&a.enable(14),E.transmission&&a.enable(15),E.sheen&&a.enable(16),E.opaque&&a.enable(17),E.pointsUvs&&a.enable(18),E.decodeVideoTexture&&a.enable(19),E.decodeVideoTextureEmissive&&a.enable(20),E.alphaToCoverage&&a.enable(21),E.numLightProbeGrids>0&&a.enable(22),E.hasPositionAttribute&&a.enable(23),y.push(a.mask)}function v(y){let E=d[y.type],w;if(E){let M=Gi[E];w=Yd.clone(M.uniforms)}else w=y.uniforms;return w}function S(y,E){let w=h.get(E);return w!==void 0?++w.usedTimes:(w=new Ty(i,E,y,s),c.push(w),h.set(E,w)),w}function b(y){if(--y.usedTimes===0){let E=c.indexOf(y);c[E]=c[c.length-1],c.pop(),h.delete(y.cacheKey),y.destroy()}}function P(y){o.remove(y)}function C(){o.dispose()}return{getParameters:f,getProgramCacheKey:x,getUniforms:v,acquireProgram:S,releaseProgram:b,releaseShaderCache:P,programs:c,dispose:C}}function Cy(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,l){i.get(a)[o]=l}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function Py(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function dp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function pp(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(d){let m=0;return d.isInstancedMesh&&(m+=2),d.isSkinnedMesh&&(m+=1),m}function o(d,m,f,x,p,g){let v=i[t];return v===void 0?(v={id:d.id,object:d,geometry:m,material:f,materialVariant:a(d),groupOrder:x,renderOrder:d.renderOrder,z:p,group:g},i[t]=v):(v.id=d.id,v.object=d,v.geometry=m,v.material=f,v.materialVariant=a(d),v.groupOrder=x,v.renderOrder=d.renderOrder,v.z=p,v.group=g),t++,v}function l(d,m,f,x,p,g,v){v.reversedDepth===!0&&(p=-p);let S=o(d,m,f,x,p,g);f.transmission>0?n.push(S):f.transparent===!0?s.push(S):e.push(S)}function c(d,m,f,x,p,g){let v=o(d,m,f,x,p,g);f.transmission>0?n.unshift(v):f.transparent===!0?s.unshift(v):e.unshift(v)}function h(d,m){e.length>1&&e.sort(d||Py),n.length>1&&n.sort(m||dp),s.length>1&&s.sort(m||dp)}function u(){for(let d=t,m=i.length;d<m;d++){let f=i[d];if(f.id===null)break;f.id=null,f.object=null,f.geometry=null,f.material=null,f.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:l,unshift:c,finish:u,sort:h}}function Iy(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new pp,i.set(n,[a])):s>=r.length?(a=new pp,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ly(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new z,color:new Ot};break;case"SpotLight":e={position:new z,direction:new z,color:new Ot,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new z,color:new Ot,distance:0,decay:0};break;case"HemisphereLight":e={direction:new z,skyColor:new Ot,groundColor:new Ot};break;case"RectAreaLight":e={color:new Ot,position:new z,halfWidth:new z,halfHeight:new z};break}return i[t.id]=e,e}}}function Dy(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new mt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Ny=0;function Uy(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Fy(i){let t=new Ly,e=Dy(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},s=new z,r=new Ue,a=new Ue;function o(c){let h=0,u=0,d=0,m=0,f=0,x=0,p=0,g=0,v=0,S=0,b=0,P=0,C=0,y=0,E=0,w=0;c.sort(Uy);for(let R=0,D=c.length;R<D;R++){let L=c[R],U=L.color,k=L.intensity,q=L.distance,V=null;if(L.shadow&&L.shadow.map&&(L.shadow.map.texture.format===Cs?V=L.shadow.map.texture:V=L.shadow.map.depthTexture||L.shadow.map.texture),L.isAmbientLight)h+=U.r*k,u+=U.g*k,d+=U.b*k;else if(L.isSunLight){let J=t.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let X=L.shadow,tt=e.get(L);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize.copy(X.mapSize).multiply(X.getFrameExtents()),n.sunShadow[f]=tt,n.sunShadowMap[f]=V;let pt=X.getViewportCount();for(let Lt=0;Lt<pt;Lt++)n.sunShadowMatrix[x+Lt]=X.getMatrix(Lt),n.sunShadowCascade[x+Lt]=X._cascadeData[Lt];x+=pt,f++}n.sun[m]=J,m++}else if(L.isDirectionalLight){let J=t.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),L.castShadow){let X=L.shadow,tt=e.get(L);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize=X.mapSize,n.directionalShadow[p]=tt,n.directionalShadowMap[p]=V,n.directionalShadowMatrix[p]=L.shadow.matrix,P++}n.directional[p]=J,p++}else if(L.isSpotLight){let J=t.get(L);J.position.setFromMatrixPosition(L.matrixWorld),J.color.copy(U).multiplyScalar(k),J.distance=q,J.coneCos=Math.cos(L.angle),J.penumbraCos=Math.cos(L.angle*(1-L.penumbra)),J.decay=L.decay,n.spot[v]=J;let X=L.shadow;if(L.map&&(n.spotLightMap[E]=L.map,E++,X.updateMatrices(L),L.castShadow&&w++),n.spotLightMatrix[v]=X.matrix,L.castShadow){let tt=e.get(L);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize=X.mapSize,n.spotShadow[v]=tt,n.spotShadowMap[v]=V,y++}v++}else if(L.isRectAreaLight){let J=t.get(L);J.color.copy(U).multiplyScalar(k),J.halfWidth.set(L.width*.5,0,0),J.halfHeight.set(0,L.height*.5,0),n.rectArea[S]=J,S++}else if(L.isPointLight){let J=t.get(L);if(J.color.copy(L.color).multiplyScalar(L.intensity),J.distance=L.distance,J.decay=L.decay,L.castShadow){let X=L.shadow,tt=e.get(L);tt.shadowIntensity=X.intensity,tt.shadowBias=X.bias,tt.shadowNormalBias=X.normalBias,tt.shadowRadius=X.radius,tt.shadowMapSize=X.mapSize,tt.shadowCameraNear=X.camera.near,tt.shadowCameraFar=X.camera.far,n.pointShadow[g]=tt,n.pointShadowMap[g]=V,n.pointShadowMatrix[g]=L.shadow.matrix,C++}n.point[g]=J,g++}else if(L.isHemisphereLight){let J=t.get(L);J.skyColor.copy(L.color).multiplyScalar(k),J.groundColor.copy(L.groundColor).multiplyScalar(k),n.hemi[b]=J,b++}}S>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=It.LTC_FLOAT_1,n.rectAreaLTC2=It.LTC_FLOAT_2):(n.rectAreaLTC1=It.LTC_HALF_1,n.rectAreaLTC2=It.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let M=n.hash;(M.sunLength!==m||M.directionalLength!==p||M.pointLength!==g||M.spotLength!==v||M.rectAreaLength!==S||M.hemiLength!==b||M.numSunShadows!==f||M.numDirectionalShadows!==P||M.numPointShadows!==C||M.numSpotShadows!==y||M.numSpotMaps!==E)&&(n.sun.length=m,n.directional.length=p,n.spot.length=v,n.rectArea.length=S,n.point.length=g,n.hemi.length=b,n.sunShadow.length=f,n.sunShadowMap.length=f,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=P,n.directionalShadowMap.length=P,n.directionalShadowMatrix.length=P,n.pointShadow.length=C,n.pointShadowMap.length=C,n.pointShadowMatrix.length=C,n.spotShadow.length=y,n.spotShadowMap.length=y,n.spotLightMatrix.length=y+E-w,n.spotLightMap.length=E,n.numSpotLightShadowsWithMaps=w,M.sunLength=m,M.directionalLength=p,M.pointLength=g,M.spotLength=v,M.rectAreaLength=S,M.hemiLength=b,M.numSunShadows=f,M.numDirectionalShadows=P,M.numPointShadows=C,M.numSpotShadows=y,M.numSpotMaps=E,n.version=Ny++)}function l(c,h){let u=0,d=0,m=0,f=0,x=0,p=0,g=h.matrixWorldInverse;for(let v=0,S=c.length;v<S;v++){let b=c[v];if(b.isSunLight){let P=n.sun[u];P.direction.setFromMatrixPosition(b.matrixWorld),P.direction.transformDirection(g),u++}else if(b.isDirectionalLight){let P=n.directional[d];P.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(g),d++}else if(b.isSpotLight){let P=n.spot[f];P.position.setFromMatrixPosition(b.matrixWorld),P.position.applyMatrix4(g),P.direction.setFromMatrixPosition(b.matrixWorld),s.setFromMatrixPosition(b.target.matrixWorld),P.direction.sub(s),P.direction.transformDirection(g),f++}else if(b.isRectAreaLight){let P=n.rectArea[x];P.position.setFromMatrixPosition(b.matrixWorld),P.position.applyMatrix4(g),a.identity(),r.copy(b.matrixWorld),r.premultiply(g),a.extractRotation(r),P.halfWidth.set(b.width*.5,0,0),P.halfHeight.set(0,b.height*.5,0),P.halfWidth.applyMatrix4(a),P.halfHeight.applyMatrix4(a),x++}else if(b.isPointLight){let P=n.point[m];P.position.setFromMatrixPosition(b.matrixWorld),P.position.applyMatrix4(g),m++}else if(b.isHemisphereLight){let P=n.hemi[p];P.direction.setFromMatrixPosition(b.matrixWorld),P.direction.transformDirection(g),p++}}}return{setup:o,setupView:l,state:n}}function mp(i){let t=new Fy(i),e=[],n=[],s=[];function r(u){h.camera=u,e.length=0,n.length=0,s.length=0}function a(u){u.isLightProbeGrid?s.push(u):e.push(u)}function o(u){n.push(u)}function l(){t.setup(e),s.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function Oy(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new mp(i),t.set(s,[o])):r>=a.length?(o=new mp(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var By=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,zy=`uniform sampler2D shadow_pass;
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
}`,ky=[new z(1,0,0),new z(-1,0,0),new z(0,1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1)],Vy=[new z(0,-1,0),new z(0,-1,0),new z(0,0,1),new z(0,0,-1),new z(0,-1,0),new z(0,-1,0)],gp=new Ue,Ja=new z,vu=new z;function Gy(i,t,e){let n=new bs,s=new mt,r=new mt,a=new We,o=new xl,l=new _l,c={},h=e.maxTextureSize,u={[Es]:xn,[xn]:Es,[Bi]:Bi},d=new jn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new mt},radius:{value:4}},vertexShader:By,fragmentShader:zy}),m=d.clone();m.defines.HORIZONTAL_PASS=1;let f=new Kn;f.setAttribute("position",new yi(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new sn(f,d),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ys;let g=this.type;this.render=function(C,y,E){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||C.length===0)return;this.type===od&&(ee("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ys);let w=i.getRenderTarget(),M=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),D=i.state;D.setBlending(Qs),D.buffers.depth.getReversed()===!0?D.buffers.color.setClear(0,0,0,0):D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let L=g!==this.type;L&&y.traverse(function(U){U.material&&(Array.isArray(U.material)?U.material.forEach(k=>k.needsUpdate=!0):U.material.needsUpdate=!0)});for(let U=0,k=C.length;U<k;U++){let q=C[U],V=q.shadow;if(V===void 0){ee("WebGLShadowMap:",q,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let J=V.getFrameExtents();s.multiply(J),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/J.x),s.x=r.x*J.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/J.y),s.y=r.y*J.y,V.mapSize.y=r.y));let X=i.state.buffers.depth.getReversed();if(V.camera._reversedDepth=X,V.map===null||L===!0){if(V.map!==null&&(V.map.depthTexture!==null&&(V.map.depthTexture.dispose(),V.map.depthTexture=null),V.map.dispose()),this.type===Fr){if(q.isPointLight){ee("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}V.map=new Jn(s.x,s.y,{format:Cs,type:Si,minFilter:Bn,magFilter:Bn,generateMipmaps:!1}),V.map.texture.name=q.name+".shadowMap",V.map.depthTexture=new ss(s.x,s.y,ei),V.map.depthTexture.name=q.name+".shadowMapDepth",V.map.depthTexture.format=Ui,V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=je,V.map.depthTexture.magFilter=je}else q.isPointLight?(V.map=new $a(s.x),V.map.depthTexture=new va(s.x,Mi)):(V.map=new Jn(s.x,s.y),V.map.depthTexture=new ss(s.x,s.y,Mi)),V.map.depthTexture.name=q.name+".shadowMap",V.map.depthTexture.format=Ui,this.type===Ys?(V.map.depthTexture.compareFunction=X?su:iu,V.map.depthTexture.minFilter=Bn,V.map.depthTexture.magFilter=Bn):(V.map.depthTexture.compareFunction=null,V.map.depthTexture.minFilter=je,V.map.depthTexture.magFilter=je);V.camera.updateProjectionMatrix()}V.map.isWebGLCubeRenderTarget!==!0&&(V.map.width!==s.x||V.map.height!==s.y)&&V.map.setSize(s.x,s.y);let tt=V.map.isWebGLCubeRenderTarget?6:V.getViewportCount();q.isPointLight!==!0&&V.updateMatrices(q,E);let pt=(V.camera.layers.mask&4294967294)!==0?V.camera.layers:E.layers;for(let Lt=0;Lt<tt;Lt++){let te=V.getCamera(Lt);if(q.isPointLight){let K=V.camera,Et=V.matrix,Ft=q.distance||K.far;Ft!==K.far&&(K.far=Ft,K.updateProjectionMatrix()),Ja.setFromMatrixPosition(q.matrixWorld),K.position.copy(Ja),vu.copy(K.position),vu.add(ky[Lt]),K.up.copy(Vy[Lt]),K.lookAt(vu),K.updateMatrixWorld(),Et.makeTranslation(-Ja.x,-Ja.y,-Ja.z),gp.multiplyMatrices(K.projectionMatrix,K.matrixWorldInverse),V._frustum.setFromProjectionMatrix(gp,K.coordinateSystem,K.reversedDepth)}if(V.map.isWebGLCubeRenderTarget)i.setRenderTarget(V.map,Lt),i.clear();else{Lt===0&&(i.setRenderTarget(V.map),i.clear());let K=V.getViewport(Lt);a.set(r.x*K.x,r.y*K.y,r.x*K.z,r.y*K.w),D.viewport(a)}n=V.getFrustum(Lt),b(y,E,te,q,pt,this.type)}V.isPointLightShadow!==!0&&this.type===Fr&&v(V,E),V.needsUpdate=!1}g=this.type,p.needsUpdate=!1,i.setRenderTarget(w,M,R)};function v(C,y){let E=t.update(x);d.defines.VSM_SAMPLES!==C.blurSamples&&(d.defines.VSM_SAMPLES=C.blurSamples,m.defines.VSM_SAMPLES=C.blurSamples,d.needsUpdate=!0,m.needsUpdate=!0),C.mapPass===null?C.mapPass=new Jn(s.x,s.y,{format:Cs,type:Si}):(C.mapPass.width!==C.map.width||C.mapPass.height!==C.map.height)&&C.mapPass.setSize(C.map.width,C.map.height),d.uniforms.shadow_pass.value=C.map.depthTexture,d.uniforms.resolution.value.set(C.map.width,C.map.height),d.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(y,null,E,d,x,null),m.uniforms.shadow_pass.value=C.mapPass.texture,m.uniforms.resolution.value.set(C.map.width,C.map.height),m.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(y,null,E,m,x,null)}function S(C,y,E,w){let M=null,R=E.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(R!==void 0)M=R;else if(M=E.isPointLight===!0?l:o,i.localClippingEnabled&&y.clipShadows===!0&&Array.isArray(y.clippingPlanes)&&y.clippingPlanes.length!==0||y.displacementMap&&y.displacementScale!==0||y.alphaMap&&y.alphaTest>0||y.map&&y.alphaTest>0||y.alphaToCoverage===!0){let D=M.uuid,L=y.uuid,U=c[D];U===void 0&&(U={},c[D]=U);let k=U[L];k===void 0&&(k=M.clone(),U[L]=k,y.addEventListener("dispose",P)),M=k}if(M.visible=y.visible,M.wireframe=y.wireframe,w===Fr?M.side=y.shadowSide!==null?y.shadowSide:y.side:M.side=y.shadowSide!==null?y.shadowSide:u[y.side],M.alphaMap=y.alphaMap,M.alphaTest=y.alphaToCoverage===!0?.5:y.alphaTest,M.map=y.map,M.clipShadows=y.clipShadows,M.clippingPlanes=y.clippingPlanes,M.clipIntersection=y.clipIntersection,M.displacementMap=y.displacementMap,M.displacementScale=y.displacementScale,M.displacementBias=y.displacementBias,M.wireframeLinewidth=y.wireframeLinewidth,M.linewidth=y.linewidth,E.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let D=i.properties.get(M);D.light=E}return M}function b(C,y,E,w,M,R){if(C.visible===!1)return;if(C.layers.test(M)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&R===Fr)&&(!C.frustumCulled||C.intersectsFrustum(n))){C.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,C.matrixWorld);let U=t.update(C),k=C.material;if(Array.isArray(k)){let q=U.groups;for(let V=0,J=q.length;V<J;V++){let X=q[V],tt=k[X.materialIndex];if(tt&&tt.visible){let pt=S(C,tt,w,R);C.onBeforeShadow(i,C,y,E,U,pt,X),i.renderBufferDirect(E,null,U,pt,C,X),C.onAfterShadow(i,C,y,E,U,pt,X)}}}else if(k.visible){let q=S(C,k,w,R);C.onBeforeShadow(i,C,y,E,U,q,null),i.renderBufferDirect(E,null,U,q,C,null),C.onAfterShadow(i,C,y,E,U,q,null)}}let L=C.children;for(let U=0,k=L.length;U<k;U++)b(L[U],y,E,w,M,R)}function P(C){C.target.removeEventListener("dispose",P);for(let E in c){let w=c[E],M=C.target.uuid;M in w&&(w[M].dispose(),delete w[M])}}}function Hy(i,t){function e(){let N=!1,Q=new We,ot=null,ut=new We(0,0,0,0);return{setMask:function(At){ot!==At&&!N&&(i.colorMask(At,At,At,At),ot=At)},setLocked:function(At){N=At},setClear:function(At,Ct,ne,lt,me){me===!0&&(At*=lt,Ct*=lt,ne*=lt),Q.set(At,Ct,ne,lt),ut.equals(Q)===!1&&(i.clearColor(At,Ct,ne,lt),ut.copy(Q))},reset:function(){N=!1,ot=null,ut.set(-1,0,0,0)}}}function n(){let N=!1,Q=!1,ot=null,ut=null,At=null;return{setReversed:function(Ct){if(Q!==Ct){let ne=t.get("EXT_clip_control");Ct?ne.clipControlEXT(ne.LOWER_LEFT_EXT,ne.ZERO_TO_ONE_EXT):ne.clipControlEXT(ne.LOWER_LEFT_EXT,ne.NEGATIVE_ONE_TO_ONE_EXT),Q=Ct;let lt=At;At=null,this.setClear(lt)}},getReversed:function(){return Q},setTest:function(Ct){Ct?Rt(i.DEPTH_TEST):Qt(i.DEPTH_TEST)},setMask:function(Ct){ot!==Ct&&!N&&(i.depthMask(Ct),ot=Ct)},setFunc:function(Ct){if(Q&&(Ct=Vd[Ct]),ut!==Ct){switch(Ct){case Zo:i.depthFunc(i.NEVER);break;case Jo:i.depthFunc(i.ALWAYS);break;case Ko:i.depthFunc(i.LESS);break;case Tr:i.depthFunc(i.LEQUAL);break;case $o:i.depthFunc(i.EQUAL);break;case jo:i.depthFunc(i.GEQUAL);break;case tl:i.depthFunc(i.GREATER);break;case el:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ut=Ct}},setLocked:function(Ct){N=Ct},setClear:function(Ct){At!==Ct&&(At=Ct,Q&&(Ct=1-Ct),i.clearDepth(Ct))},reset:function(){N=!1,ot=null,ut=null,At=null,Q=!1}}}function s(){let N=!1,Q=null,ot=null,ut=null,At=null,Ct=null,ne=null,lt=null,me=null;return{setTest:function(Ht){N||(Ht?Rt(i.STENCIL_TEST):Qt(i.STENCIL_TEST))},setMask:function(Ht){Q!==Ht&&!N&&(i.stencilMask(Ht),Q=Ht)},setFunc:function(Ht,Pt,ge){(ot!==Ht||ut!==Pt||At!==ge)&&(i.stencilFunc(Ht,Pt,ge),ot=Ht,ut=Pt,At=ge)},setOp:function(Ht,Pt,ge){(Ct!==Ht||ne!==Pt||lt!==ge)&&(i.stencilOp(Ht,Pt,ge),Ct=Ht,ne=Pt,lt=ge)},setLocked:function(Ht){N=Ht},setClear:function(Ht){me!==Ht&&(i.clearStencil(Ht),me=Ht)},reset:function(){N=!1,Q=null,ot=null,ut=null,At=null,Ct=null,ne=null,lt=null,me=null}}}let r=new e,a=new n,o=new s,l={},c=new WeakMap,h={},u={},d={},m=new WeakMap,f=[],x=null,p=!1,g=null,v=null,S=null,b=null,P=null,C=null,y=null,E=new Ot(0,0,0),w=0,M=!1,R=null,D=null,L=null,U=null,k=null,q=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),V=!1,J=0,X=i.getParameter(i.VERSION);X.indexOf("WebGL")!==-1?(J=parseFloat(/^WebGL (\d)/.exec(X)[1]),V=J>=1):X.indexOf("OpenGL ES")!==-1&&(J=parseFloat(/^OpenGL ES (\d)/.exec(X)[1]),V=J>=2);let tt=null,pt={},Lt=i.getParameter(i.SCISSOR_BOX),te=i.getParameter(i.VIEWPORT),K=new We().fromArray(Lt),Et=new We().fromArray(te);function Ft(N,Q,ot,ut){let At=new Uint8Array(4),Ct=i.createTexture();i.bindTexture(N,Ct),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let ne=0;ne<ot;ne++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(Q,0,i.RGBA,1,1,ut,0,i.RGBA,i.UNSIGNED_BYTE,At):i.texImage2D(Q+ne,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,At);return Ct}let Yt={};Yt[i.TEXTURE_2D]=Ft(i.TEXTURE_2D,i.TEXTURE_2D,1),Yt[i.TEXTURE_CUBE_MAP]=Ft(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Yt[i.TEXTURE_2D_ARRAY]=Ft(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Yt[i.TEXTURE_3D]=Ft(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),Rt(i.DEPTH_TEST),a.setFunc(Tr),Tt(!1),ce(Oh),Rt(i.CULL_FACE),ft(Qs);function Rt(N){h[N]!==!0&&(i.enable(N),h[N]=!0)}function Qt(N){h[N]!==!1&&(i.disable(N),h[N]=!1)}function qe(N,Q){return N===i.FRAMEBUFFER?d[i.DRAW_FRAMEBUFFER]===Q&&d[i.READ_FRAMEBUFFER]===Q?!1:(i.bindFramebuffer(i.FRAMEBUFFER,Q),d[i.DRAW_FRAMEBUFFER]=Q,d[i.READ_FRAMEBUFFER]=Q,!0):d[N]===Q?!1:(i.bindFramebuffer(N,Q),d[N]=Q,!0)}function Kt(N){return N===i.FRAMEBUFFER&&(N=i.DRAW_FRAMEBUFFER),d[N]||null}function ye(N,Q){let ot=f,ut=!1;if(N){ot=m.get(Q),ot===void 0&&(ot=[],m.set(Q,ot));let At=N.textures;if(ot.length!==At.length||ot[0]!==i.COLOR_ATTACHMENT0){for(let Ct=0,ne=At.length;Ct<ne;Ct++)ot[Ct]=i.COLOR_ATTACHMENT0+Ct;ot.length=At.length,ut=!0}}else ot[0]!==i.BACK&&(ot[0]=i.BACK,ut=!0);ut&&i.drawBuffers(ot)}function Ce(N){return x!==N?(i.useProgram(N),x=N,!0):!1}let st={[Zs]:i.FUNC_ADD,[cd]:i.FUNC_SUBTRACT,[hd]:i.FUNC_REVERSE_SUBTRACT};st[ud]=i.MIN,st[fd]=i.MAX;let _t={[dd]:i.ZERO,[pd]:i.ONE,[md]:i.SRC_COLOR,[kh]:i.SRC_ALPHA,[Md]:i.SRC_ALPHA_SATURATE,[yd]:i.DST_COLOR,[xd]:i.DST_ALPHA,[gd]:i.ONE_MINUS_SRC_COLOR,[Vh]:i.ONE_MINUS_SRC_ALPHA,[vd]:i.ONE_MINUS_DST_COLOR,[_d]:i.ONE_MINUS_DST_ALPHA,[Sd]:i.CONSTANT_COLOR,[bd]:i.ONE_MINUS_CONSTANT_COLOR,[wd]:i.CONSTANT_ALPHA,[Td]:i.ONE_MINUS_CONSTANT_ALPHA};function ft(N,Q,ot,ut,At,Ct,ne,lt,me,Ht){if(N===Qs){p===!0&&(Qt(i.BLEND),p=!1);return}if(p===!1&&(Rt(i.BLEND),p=!0),N!==ld){if(N!==g||Ht!==M){if((v!==Zs||P!==Zs)&&(i.blendEquation(i.FUNC_ADD),v=Zs,P=Zs),Ht)switch(N){case Or:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ka:i.blendFunc(i.ONE,i.ONE);break;case Bh:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case zh:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:jt("WebGLState: Invalid blending: ",N);break}else switch(N){case Or:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ka:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Bh:jt("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case zh:jt("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:jt("WebGLState: Invalid blending: ",N);break}S=null,b=null,C=null,y=null,E.set(0,0,0),w=0,g=N,M=Ht}return}At=At||Q,Ct=Ct||ot,ne=ne||ut,(Q!==v||At!==P)&&(i.blendEquationSeparate(st[Q],st[At]),v=Q,P=At),(ot!==S||ut!==b||Ct!==C||ne!==y)&&(i.blendFuncSeparate(_t[ot],_t[ut],_t[Ct],_t[ne]),S=ot,b=ut,C=Ct,y=ne),(lt.equals(E)===!1||me!==w)&&(i.blendColor(lt.r,lt.g,lt.b,me),E.copy(lt),w=me),g=N,M=!1}function Ut(N,Q){N.side===Bi?Qt(i.CULL_FACE):Rt(i.CULL_FACE);let ot=N.side===xn;Q&&(ot=!ot),Tt(ot),N.blending===Or&&N.transparent===!1?ft(Qs):ft(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),a.setFunc(N.depthFunc),a.setTest(N.depthTest),a.setMask(N.depthWrite),r.setMask(N.colorWrite);let ut=N.stencilWrite;o.setTest(ut),ut&&(o.setMask(N.stencilWriteMask),o.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),o.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),ve(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?Rt(i.SAMPLE_ALPHA_TO_COVERAGE):Qt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Tt(N){R!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),R=N)}function ce(N){N!==rd?(Rt(i.CULL_FACE),N!==D&&(N===Oh?i.cullFace(i.BACK):N===ad?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Qt(i.CULL_FACE),D=N}function Wt(N){N!==L&&(V&&i.lineWidth(N),L=N)}function ve(N,Q,ot){N?(Rt(i.POLYGON_OFFSET_FILL),(U!==Q||k!==ot)&&(U=Q,k=ot,a.getReversed()&&(Q=-Q,ot=-ot),i.polygonOffset(Q,ot))):Qt(i.POLYGON_OFFSET_FILL)}function Ae(N){N?Rt(i.SCISSOR_TEST):Qt(i.SCISSOR_TEST)}function De(N){N===void 0&&(N=i.TEXTURE0+q-1),tt!==N&&(i.activeTexture(N),tt=N)}function O(N,Q,ot){ot===void 0&&(tt===null?ot=i.TEXTURE0+q-1:ot=tt);let ut=pt[ot];ut===void 0&&(ut={type:void 0,texture:void 0},pt[ot]=ut),(ut.type!==N||ut.texture!==Q)&&(tt!==ot&&(i.activeTexture(ot),tt=ot),i.bindTexture(N,Q||Yt[N]),ut.type=N,ut.texture=Q)}function rn(){let N=pt[tt];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function Me(){try{i.compressedTexImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function Ve(){try{i.compressedTexImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function gt(){try{i.texSubImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function en(){try{i.texSubImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function $t(){try{i.compressedTexSubImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function oe(){try{i.compressedTexSubImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function I(){try{i.texStorage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function T(){try{i.texStorage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function G(){try{i.texImage2D(...arguments)}catch(N){jt("WebGLState:",N)}}function at(){try{i.texImage3D(...arguments)}catch(N){jt("WebGLState:",N)}}function et(N){return u[N]!==void 0?u[N]:i.getParameter(N)}function xt(N,Q){u[N]!==Q&&(i.pixelStorei(N,Q),u[N]=Q)}function St(N){K.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),K.copy(N))}function $(N){Et.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),Et.copy(N))}function j(N,Q){let ot=c.get(Q);ot===void 0&&(ot=new WeakMap,c.set(Q,ot));let ut=ot.get(N);ut===void 0&&(ut=i.getUniformBlockIndex(Q,N.name),i.uniformBlockBinding(Q,ut,ut),ot.set(N,ut))}function yt(N,Q,ot){let At=c.get(Q).get(N);l[At]!==ot&&(i.bindBufferBase(i.UNIFORM_BUFFER,At,ot),l[At]=ot)}function Bt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},u={},tt=null,pt={},d={},l={},m=new WeakMap,f=[],x=null,p=!1,g=null,v=null,S=null,b=null,P=null,C=null,y=null,E=new Ot(0,0,0),w=0,M=!1,R=null,D=null,L=null,U=null,k=null,K.set(0,0,i.canvas.width,i.canvas.height),Et.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:Rt,disable:Qt,bindFramebuffer:qe,getBoundFramebuffer:Kt,drawBuffers:ye,useProgram:Ce,setBlending:ft,setMaterial:Ut,setFlipSided:Tt,setCullFace:ce,setLineWidth:Wt,setPolygonOffset:ve,setScissorTest:Ae,activeTexture:De,bindTexture:O,unbindTexture:rn,compressedTexImage2D:Me,compressedTexImage3D:Ve,texImage2D:G,texImage3D:at,pixelStorei:xt,getParameter:et,updateUBOMapping:j,uniformBlockBinding:yt,texStorage2D:I,texStorage3D:T,texSubImage2D:gt,texSubImage3D:en,compressedTexSubImage2D:$t,compressedTexSubImage3D:oe,scissor:St,viewport:$,reset:Bt}}function Wy(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new mt,h=new WeakMap,u=new Set,d,m=new WeakMap,f=new Set,x=new FinalizationRegistry(I=>f.delete(I)),p=!1;try{p=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(I,T){return p?new OffscreenCanvas(I,T):ha("canvas")}function v(I,T,G){let at=1,et=oe(I);if((et.width>G||et.height>G)&&(at=G/Math.max(et.width,et.height)),at<1)if(typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&I instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&I instanceof ImageBitmap||typeof VideoFrame<"u"&&I instanceof VideoFrame){let xt=Math.floor(at*et.width),St=Math.floor(at*et.height);d===void 0&&(d=g(xt,St));let $=T?g(xt,St):d;return $.width=xt,$.height=St,$.getContext("2d").drawImage(I,0,0,xt,St),ee("WebGLRenderer: Texture has been resized from ("+et.width+"x"+et.height+") to ("+xt+"x"+St+")."),$}else return"data"in I&&ee("WebGLRenderer: Image in DataTexture is too big ("+et.width+"x"+et.height+")."),I;return I}function S(I){return I.type===ei&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:I.generateMipmaps}function b(I){i.generateMipmap(I)}function P(I){return I.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:I.isWebGL3DRenderTarget?i.TEXTURE_3D:I.isWebGLArrayRenderTarget||I.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function C(I,T,G,at,et,xt=!1){if(I!==null){if(i[I]!==void 0)return i[I];ee("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+I+"'")}let St;at&&(St=t.get("EXT_texture_norm16"),St||ee("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let $=T;if(T===i.RED&&(G===i.FLOAT&&($=i.R32F),G===i.HALF_FLOAT&&($=i.R16F),G===i.UNSIGNED_BYTE&&($=i.R8),G===i.UNSIGNED_SHORT&&St&&($=St.R16_EXT),G===i.SHORT&&St&&($=St.R16_SNORM_EXT)),T===i.RED_INTEGER&&(G===i.UNSIGNED_BYTE&&($=i.R8UI),G===i.UNSIGNED_SHORT&&($=i.R16UI),G===i.UNSIGNED_INT&&($=i.R32UI),G===i.BYTE&&($=i.R8I),G===i.SHORT&&($=i.R16I),G===i.INT&&($=i.R32I)),T===i.RG&&(G===i.FLOAT&&($=i.RG32F),G===i.HALF_FLOAT&&($=i.RG16F),G===i.UNSIGNED_BYTE&&($=i.RG8),G===i.UNSIGNED_SHORT&&St&&($=St.RG16_EXT),G===i.SHORT&&St&&($=St.RG16_SNORM_EXT)),T===i.RG_INTEGER&&(G===i.UNSIGNED_BYTE&&($=i.RG8UI),G===i.UNSIGNED_SHORT&&($=i.RG16UI),G===i.UNSIGNED_INT&&($=i.RG32UI),G===i.BYTE&&($=i.RG8I),G===i.SHORT&&($=i.RG16I),G===i.INT&&($=i.RG32I)),T===i.RGB_INTEGER&&(G===i.UNSIGNED_BYTE&&($=i.RGB8UI),G===i.UNSIGNED_SHORT&&($=i.RGB16UI),G===i.UNSIGNED_INT&&($=i.RGB32UI),G===i.BYTE&&($=i.RGB8I),G===i.SHORT&&($=i.RGB16I),G===i.INT&&($=i.RGB32I)),T===i.RGBA_INTEGER&&(G===i.UNSIGNED_BYTE&&($=i.RGBA8UI),G===i.UNSIGNED_SHORT&&($=i.RGBA16UI),G===i.UNSIGNED_INT&&($=i.RGBA32UI),G===i.BYTE&&($=i.RGBA8I),G===i.SHORT&&($=i.RGBA16I),G===i.INT&&($=i.RGBA32I)),T===i.RGB&&(G===i.UNSIGNED_SHORT&&St&&($=St.RGB16_EXT),G===i.SHORT&&St&&($=St.RGB16_SNORM_EXT),G===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),G===i.UNSIGNED_INT_10F_11F_11F_REV&&($=i.R11F_G11F_B10F)),T===i.RGBA){let j=xt?ca:Re.getTransfer(et);G===i.FLOAT&&($=i.RGBA32F),G===i.HALF_FLOAT&&($=i.RGBA16F),G===i.UNSIGNED_BYTE&&($=j===Be?i.SRGB8_ALPHA8:i.RGBA8),G===i.UNSIGNED_SHORT&&St&&($=St.RGBA16_EXT),G===i.SHORT&&St&&($=St.RGBA16_SNORM_EXT),G===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),G===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function y(I,T){let G;return I?T===null||T===Mi||T===Ks?G=i.DEPTH24_STENCIL8:T===ei?G=i.DEPTH32F_STENCIL8:T===Br&&(G=i.DEPTH24_STENCIL8,ee("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===Mi||T===Ks?G=i.DEPTH_COMPONENT24:T===ei?G=i.DEPTH_COMPONENT32F:T===Br&&(G=i.DEPTH_COMPONENT16),G}function E(I,T){return S(I)===!0||I.isFramebufferTexture&&I.minFilter!==je&&I.minFilter!==Bn?Math.log2(Math.max(T.width,T.height))+1:I.mipmaps.length>0?I.mipmaps.length:I.isCompressedTexture&&Array.isArray(I.image)?T.mipmaps.length:1}function w(I){let T=new WeakRef(I);n.get(I).__ref=T,f.add(T),x.register(I,T,T)}function M(I){let T=n.get(I).__ref;T!==void 0&&(f.delete(T),x.unregister(T))}function R(I){L(I.target)}function D(I){U(I.target)}function L(I){I.removeEventListener("dispose",R),M(I),q(I),I.isVideoTexture&&h.delete(I),I.isHTMLTexture&&u.delete(I)}function U(I){I.removeEventListener("dispose",D),M(I),J(I)}function k(){for(let I of f){let T=I.deref();T!==void 0&&(T.isRenderTarget===!0?U(T):L(T))}f.clear(),u.clear()}function q(I){let T=n.get(I);if(T.__webglInit===void 0)return;let G=I.source,at=m.get(G);if(at){let et=at[T.__cacheKey];et.usedTimes--,et.usedTimes===0&&V(I),Object.keys(at).length===0&&m.delete(G)}n.remove(I)}function V(I){let T=n.get(I);i.deleteTexture(T.__webglTexture);let G=I.source,at=m.get(G);delete at[T.__cacheKey],a.memory.textures--}function J(I){let T=n.get(I);T.__depthDisposeCallback&&T.__depthDisposeCallback();let G=I.depthTexture;if(G&&G.renderTarget===I&&L(G),I.isWebGLCubeRenderTarget)for(let et=0;et<6;et++){if(Array.isArray(T.__webglFramebuffer[et]))for(let xt=0;xt<T.__webglFramebuffer[et].length;xt++)i.deleteFramebuffer(T.__webglFramebuffer[et][xt]);else i.deleteFramebuffer(T.__webglFramebuffer[et]);T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer[et])}else{if(Array.isArray(T.__webglFramebuffer))for(let et=0;et<T.__webglFramebuffer.length;et++)i.deleteFramebuffer(T.__webglFramebuffer[et]);else i.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&i.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&i.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let et=0;et<T.__webglColorRenderbuffer.length;et++)T.__webglColorRenderbuffer[et]&&i.deleteRenderbuffer(T.__webglColorRenderbuffer[et]);T.__webglDepthRenderbuffer&&i.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let at=I.textures;for(let et=0,xt=at.length;et<xt;et++){let St=n.get(at[et]);St.__webglTexture&&(i.deleteTexture(St.__webglTexture),a.memory.textures--),n.remove(at[et])}n.remove(I)}let X=0;function tt(){X=0}function pt(){return X}function Lt(I){X=I}function te(){let I=X;return I>=s.maxTextures&&ee("WebGLTextures: Trying to use "+(I+1)+" texture units while this GPU supports only "+s.maxTextures),X+=1,I}function K(I){let T=[];return T.push(I.wrapS),T.push(I.wrapT),T.push(I.wrapR||0),T.push(I.magFilter),T.push(I.minFilter),T.push(I.anisotropy),T.push(I.internalFormat),T.push(I.format),T.push(I.type),T.push(I.generateMipmaps),T.push(I.mipmapsAutoUpdate),T.push(I.premultiplyAlpha),T.push(I.flipY),T.push(I.unpackAlignment),T.push(I.colorSpace),T.join()}function Et(I,T){let G=n.get(I);if(I.isVideoTexture&&en(I),I.isRenderTargetTexture===!1&&I.isExternalTexture!==!0&&I.version>0&&G.__version!==I.version){let at=I.image;if(at===null)ee("WebGLRenderer: Texture marked for update but no image data found.");else if(at.complete===!1)ee("WebGLRenderer: Texture marked for update but image is incomplete");else{ft(G,I,T);return}}else I.isExternalTexture&&(G.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,G.__webglTexture,i.TEXTURE0+T)}function Ft(I,T){let G=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&G.__version!==I.version){ft(G,I,T);return}else I.isExternalTexture&&(G.__webglTexture=I.sourceTexture?I.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,G.__webglTexture,i.TEXTURE0+T)}function Yt(I,T){let G=n.get(I);if(I.isRenderTargetTexture===!1&&I.version>0&&G.__version!==I.version){ft(G,I,T);return}e.bindTexture(i.TEXTURE_3D,G.__webglTexture,i.TEXTURE0+T)}function Rt(I,T){let G=n.get(I);if(I.version>0&&G.__version!==I.version){Ut(G,I,T);return}e.bindTexture(i.TEXTURE_CUBE_MAP,G.__webglTexture,i.TEXTURE0+T)}let Qt={[nl]:i.REPEAT,[Di]:i.CLAMP_TO_EDGE,[il]:i.MIRRORED_REPEAT},qe={[je]:i.NEAREST,[Dl]:i.NEAREST_MIPMAP_NEAREST,[Jh]:i.NEAREST_MIPMAP_LINEAR,[Bn]:i.LINEAR,[Rd]:i.LINEAR_MIPMAP_NEAREST,[Js]:i.LINEAR_MIPMAP_LINEAR},Kt={[Ld]:i.NEVER,[ru]:i.ALWAYS,[Dd]:i.LESS,[iu]:i.LEQUAL,[Nd]:i.EQUAL,[su]:i.GEQUAL,[Ud]:i.GREATER,[Fd]:i.NOTEQUAL};function ye(I,T){let G=T.magFilter,at=T.minFilter;if(T.type===ei&&T.format!==Ui&&T.format!==ki&&t.has("OES_texture_float_linear")===!1&&((G!==je||at!==je&&at!==Dl)&&Ni("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=je,at=at!==je&&at!==Bn&&T.mipmaps.length>0?Dl:je),i.texParameteri(I,i.TEXTURE_WRAP_S,Qt[T.wrapS]),i.texParameteri(I,i.TEXTURE_WRAP_T,Qt[T.wrapT]),(I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY)&&i.texParameteri(I,i.TEXTURE_WRAP_R,Qt[T.wrapR]),i.texParameteri(I,i.TEXTURE_MAG_FILTER,qe[G]),i.texParameteri(I,i.TEXTURE_MIN_FILTER,qe[at]),T.compareFunction&&(i.texParameteri(I,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(I,i.TEXTURE_COMPARE_FUNC,Kt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===je||T.minFilter!==Jh&&T.minFilter!==Js||T.type===ei&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||n.get(T).__currentAnisotropy){let et=t.get("EXT_texture_filter_anisotropic");i.texParameterf(I,et.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,s.getMaxAnisotropy())),n.get(T).__currentAnisotropy=T.anisotropy}}}function Ce(I,T){let G=!1;I.__webglInit===void 0&&(I.__webglInit=!0,T.addEventListener("dispose",R),w(T));let at=T.source,et=m.get(at);et===void 0&&(et={},m.set(at,et));let xt=K(T);if(xt!==I.__cacheKey){et[xt]===void 0&&(et[xt]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,G=!0),et[xt].usedTimes++;let St=et[I.__cacheKey];St!==void 0&&(et[I.__cacheKey].usedTimes--,St.usedTimes===0&&V(T)),I.__cacheKey=xt,I.__webglTexture=et[xt].texture}return G}function st(I,T,G){return Math.floor(Math.floor(I/G)/T)}function _t(I,T,G,at){let xt=I.updateRanges;if(xt.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,G,at,T.data);else{xt.sort((Bt,N)=>Bt.start-N.start);let St=0;for(let Bt=1;Bt<xt.length;Bt++){let N=xt[St],Q=xt[Bt],ot=N.start+N.count,ut=st(Q.start,T.width,4),At=st(N.start,T.width,4);Q.start<=ot+1&&ut===At&&st(Q.start+Q.count-1,T.width,4)===ut?N.count=Math.max(N.count,Q.start+Q.count-N.start):(++St,xt[St]=Q)}xt.length=St+1;let $=e.getParameter(i.UNPACK_ROW_LENGTH),j=e.getParameter(i.UNPACK_SKIP_PIXELS),yt=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,T.width);for(let Bt=0,N=xt.length;Bt<N;Bt++){let Q=xt[Bt],ot=Math.floor(Q.start/4),ut=Math.ceil(Q.count/4),At=ot%T.width,Ct=Math.floor(ot/T.width),ne=ut,lt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,At),e.pixelStorei(i.UNPACK_SKIP_ROWS,Ct),e.texSubImage2D(i.TEXTURE_2D,0,At,Ct,ne,lt,G,at,T.data)}I.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,$),e.pixelStorei(i.UNPACK_SKIP_PIXELS,j),e.pixelStorei(i.UNPACK_SKIP_ROWS,yt)}}function ft(I,T,G){let at=i.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(at=i.TEXTURE_2D_ARRAY),T.isData3DTexture&&(at=i.TEXTURE_3D);let et=Ce(I,T),xt=T.source;e.bindTexture(at,I.__webglTexture,i.TEXTURE0+G);let St=n.get(xt);if(xt.version!==St.__version||et===!0){if(e.activeTexture(i.TEXTURE0+G),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let lt=Re.getPrimaries(Re.workingColorSpace),me=T.colorSpace===os?null:Re.getPrimaries(T.colorSpace),Ht=T.colorSpace===os||lt===me?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ht)}e.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment);let j=v(T.image,!1,s.maxTextureSize);j=$t(T,j);let yt=r.convert(T.format,T.colorSpace),Bt=r.convert(T.type),N=C(T.internalFormat,yt,Bt,T.normalized,T.colorSpace,T.isVideoTexture);ye(at,T);let Q,ot=T.mipmaps,ut=T.isVideoTexture!==!0,At=St.__version===void 0||et===!0,Ct=xt.dataReady,ne=E(T,j);if(T.isDepthTexture)N=y(T.format===ki,T.type),At&&(ut?e.texStorage2D(i.TEXTURE_2D,1,N,j.width,j.height):e.texImage2D(i.TEXTURE_2D,0,N,j.width,j.height,0,yt,Bt,null));else if(T.isDataTexture)if(ot.length>0){ut&&At&&e.texStorage2D(i.TEXTURE_2D,ne,N,ot[0].width,ot[0].height);for(let lt=0,me=ot.length;lt<me;lt++)Q=ot[lt],ut?Ct&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,Q.width,Q.height,yt,Bt,Q.data):e.texImage2D(i.TEXTURE_2D,lt,N,Q.width,Q.height,0,yt,Bt,Q.data);T.generateMipmaps=!1}else ut?(At&&e.texStorage2D(i.TEXTURE_2D,ne,N,j.width,j.height),Ct&&_t(T,j,yt,Bt)):e.texImage2D(i.TEXTURE_2D,0,N,j.width,j.height,0,yt,Bt,j.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){ut&&At&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ne,N,ot[0].width,ot[0].height,j.depth);for(let lt=0,me=ot.length;lt<me;lt++)if(Q=ot[lt],T.format!==bi)if(yt!==null)if(ut){if(Ct)if(T.layerUpdates.size>0){let Ht=du(Q.width,Q.height,T.format,T.type);for(let Pt of T.layerUpdates){let ge=Q.data.subarray(Pt*Ht/Q.data.BYTES_PER_ELEMENT,(Pt+1)*Ht/Q.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,Pt,Q.width,Q.height,1,yt,ge)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,0,Q.width,Q.height,j.depth,yt,Q.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,lt,N,Q.width,Q.height,j.depth,0,Q.data,0,0);else ee("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ut?Ct&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,lt,0,0,0,Q.width,Q.height,j.depth,yt,Bt,Q.data):e.texImage3D(i.TEXTURE_2D_ARRAY,lt,N,Q.width,Q.height,j.depth,0,yt,Bt,Q.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{ut&&At&&e.texStorage2D(i.TEXTURE_2D,ne,N,ot[0].width,ot[0].height);for(let lt=0,me=ot.length;lt<me;lt++)Q=ot[lt],T.format!==bi?yt!==null?ut?Ct&&e.compressedTexSubImage2D(i.TEXTURE_2D,lt,0,0,Q.width,Q.height,yt,Q.data):e.compressedTexImage2D(i.TEXTURE_2D,lt,N,Q.width,Q.height,0,Q.data):ee("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ut?Ct&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,Q.width,Q.height,yt,Bt,Q.data):e.texImage2D(i.TEXTURE_2D,lt,N,Q.width,Q.height,0,yt,Bt,Q.data)}else if(T.isDataArrayTexture)if(ut){if(At&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ne,N,j.width,j.height,j.depth),Ct)if(T.layerUpdates.size>0){let lt=du(j.width,j.height,T.format,T.type);for(let me of T.layerUpdates){let Ht=j.data.subarray(me*lt/j.data.BYTES_PER_ELEMENT,(me+1)*lt/j.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,me,j.width,j.height,1,yt,Bt,Ht)}T.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,j.width,j.height,j.depth,yt,Bt,j.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,N,j.width,j.height,j.depth,0,yt,Bt,j.data);else if(T.isData3DTexture)ut?(At&&e.texStorage3D(i.TEXTURE_3D,ne,N,j.width,j.height,j.depth),Ct&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,j.width,j.height,j.depth,yt,Bt,j.data)):e.texImage3D(i.TEXTURE_3D,0,N,j.width,j.height,j.depth,0,yt,Bt,j.data);else if(T.isFramebufferTexture){if(At)if(ut)e.texStorage2D(i.TEXTURE_2D,ne,N,j.width,j.height);else{let lt=j.width,me=j.height;for(let Ht=0;Ht<ne;Ht++)e.texImage2D(i.TEXTURE_2D,Ht,N,lt,me,0,yt,Bt,null),lt>>=1,me>>=1}}else if(T.isHTMLTexture){if(typeof i.texElementSubImage2D=="function"){let lt=i.canvas;if(lt.getAttribute("content")!=="drawable"&&lt.setAttribute("content","drawable"),j.hasAttribute("drawable")||j.setAttribute("drawable",""),j.parentNode!==lt){lt.appendChild(j),u.add(T),lt.onpaint=ge=>{let an=ge.changedElements;for(let fi of u)an.includes(fi.image)&&(fi.needsUpdate=!0)},lt.requestPaint();return}let me;try{me=lt.getElementImageDefaultSize(j)}catch(ge){if(ge.name!=="InvalidStateError")throw ge;lt.requestPaint();return}let Ht=Math.ceil(me.width),Pt=Math.ceil(me.height);if(Ht===0||Pt===0)return;(At||I.__width!==Ht||I.__height!==Pt)&&(e.texImage2D(i.TEXTURE_2D,0,i.RGBA8,Ht,Pt,0,i.RGBA,i.UNSIGNED_BYTE,null),I.__width=Ht,I.__height=Pt),i.texElementSubImage2D(i.TEXTURE_2D,0,0,0,j,{width:Ht,height:Pt}),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ot.length>0){if(ut&&At){let lt=oe(ot[0]);e.texStorage2D(i.TEXTURE_2D,ne,N,lt.width,lt.height)}for(let lt=0,me=ot.length;lt<me;lt++)Q=ot[lt],ut?Ct&&e.texSubImage2D(i.TEXTURE_2D,lt,0,0,yt,Bt,Q):e.texImage2D(i.TEXTURE_2D,lt,N,yt,Bt,Q);T.generateMipmaps=!1}else if(ut){if(At){let lt=oe(j);e.texStorage2D(i.TEXTURE_2D,ne,N,lt.width,lt.height)}Ct&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,yt,Bt,j)}else e.texImage2D(i.TEXTURE_2D,0,N,yt,Bt,j);S(T)&&T.mipmapsAutoUpdate===!0&&b(at),St.__version=xt.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function Ut(I,T,G){if(T.image.length!==6)return;let at=Ce(I,T),et=T.source;e.bindTexture(i.TEXTURE_CUBE_MAP,I.__webglTexture,i.TEXTURE0+G);let xt=n.get(et);if(et.version!==xt.__version||at===!0){e.activeTexture(i.TEXTURE0+G);let St=Re.getPrimaries(Re.workingColorSpace),$=T.colorSpace===os?null:Re.getPrimaries(T.colorSpace),j=T.colorSpace===os||St===$?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,j);let yt=T.isCompressedTexture||T.image[0].isCompressedTexture,Bt=T.image[0]&&T.image[0].isDataTexture,N=[];for(let Pt=0;Pt<6;Pt++)!yt&&!Bt?N[Pt]=v(T.image[Pt],!0,s.maxCubemapSize):N[Pt]=Bt?T.image[Pt].image:T.image[Pt],N[Pt]=$t(T,N[Pt]);let Q=N[0],ot=r.convert(T.format,T.colorSpace),ut=r.convert(T.type),At=C(T.internalFormat,ot,ut,T.normalized,T.colorSpace),Ct=T.isVideoTexture!==!0,ne=xt.__version===void 0||at===!0,lt=et.dataReady,me=E(T,Q);ye(i.TEXTURE_CUBE_MAP,T);let Ht;if(T.isDepthTexture){if(At=y(T.format===ki,T.type),ne)if(Ct)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,At,Q.width,Q.height);else for(let Pt=0;Pt<6;Pt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,At,Q.width,Q.height,0,ot,ut,null)}else if(yt){Ct&&ne&&e.texStorage2D(i.TEXTURE_CUBE_MAP,me,At,Q.width,Q.height);for(let Pt=0;Pt<6;Pt++){Ht=N[Pt].mipmaps;for(let ge=0;ge<Ht.length;ge++){let an=Ht[ge];T.format!==bi?ot!==null?Ct?lt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge,0,0,an.width,an.height,ot,an.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge,At,an.width,an.height,0,an.data):ee("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ct?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge,0,0,an.width,an.height,ot,ut,an.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge,At,an.width,an.height,0,ot,ut,an.data)}}}else{if(Ht=T.mipmaps,Ct&&ne){Ht.length>0&&me++;let Pt=oe(N[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,me,At,Pt.width,Pt.height)}for(let Pt=0;Pt<6;Pt++)if(Bt){Ct?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,N[Pt].width,N[Pt].height,ot,ut,N[Pt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,At,N[Pt].width,N[Pt].height,0,ot,ut,N[Pt].data);for(let ge=0;ge<Ht.length;ge++){let fi=Ht[ge].image[Pt].image;Ct?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge+1,0,0,fi.width,fi.height,ot,ut,fi.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge+1,At,fi.width,fi.height,0,ot,ut,fi.data)}}else{Ct?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,0,0,ot,ut,N[Pt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,0,At,ot,ut,N[Pt]);for(let ge=0;ge<Ht.length;ge++){let an=Ht[ge];Ct?lt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge+1,0,0,ot,ut,an.image[Pt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+Pt,ge+1,At,ot,ut,an.image[Pt])}}}S(T)&&T.mipmapsAutoUpdate===!0&&b(i.TEXTURE_CUBE_MAP),xt.__version=et.version,T.onUpdate&&T.onUpdate(T)}I.__version=T.version}function Tt(I,T,G,at,et,xt){let St=r.convert(G.format,G.colorSpace),$=r.convert(G.type),j=C(G.internalFormat,St,$,G.normalized,G.colorSpace),yt=n.get(T),Bt=n.get(G);if(Bt.__renderTarget=T,!yt.__hasExternalTextures){let N=Math.max(1,T.width>>xt),Q=Math.max(1,T.height>>xt);et===i.TEXTURE_3D||et===i.TEXTURE_2D_ARRAY?e.texImage3D(et,xt,j,N,Q,T.depth,0,St,$,null):e.texImage2D(et,xt,j,N,Q,0,St,$,null)}e.bindFramebuffer(i.FRAMEBUFFER,I),gt(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,et,Bt.__webglTexture,0,Ve(T)):(et===i.TEXTURE_2D||et>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&et<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,at,et,Bt.__webglTexture,xt),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ce(I,T,G){if(i.bindRenderbuffer(i.RENDERBUFFER,I),T.depthBuffer){let at=T.depthTexture,et=at&&at.isDepthTexture?at.type:null,xt=y(T.stencilBuffer,et),St=T.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;gt(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ve(T),xt,T.width,T.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ve(T),xt,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,xt,T.width,T.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,St,i.RENDERBUFFER,I)}else{let at=T.textures;for(let et=0;et<at.length;et++){let xt=at[et],St=r.convert(xt.format,xt.colorSpace),$=r.convert(xt.type),j=C(xt.internalFormat,St,$,xt.normalized,xt.colorSpace);gt(T)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Ve(T),j,T.width,T.height):G?i.renderbufferStorageMultisample(i.RENDERBUFFER,Ve(T),j,T.width,T.height):i.renderbufferStorage(i.RENDERBUFFER,j,T.width,T.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Wt(I,T,G){let at=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,I),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let et=n.get(T.depthTexture);et.__renderTarget=T;let xt=at?T.depthTexture.image[0]:T.depthTexture.image;(!et.__webglTexture||xt.width!==T.width||xt.height!==T.height)&&(xt.width=T.width,xt.height=T.height,T.depthTexture.needsUpdate=!0),at?Rt(T.depthTexture,0):Et(T.depthTexture,0);let St=et.__webglTexture,$=Ve(T),j=at?i.TEXTURE_CUBE_MAP_POSITIVE_X+G:i.TEXTURE_2D,yt=T.depthTexture.format===ki?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(T.depthTexture.format===Ui)gt(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,yt,j,St,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,yt,j,St,0);else if(T.depthTexture.format===ki)gt(T)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,yt,j,St,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,yt,j,St,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ve(I){let T=n.get(I),G=I.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==I.depthTexture){let at=I.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),at){let et=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,at.removeEventListener("dispose",et)};at.addEventListener("dispose",et),T.__depthDisposeCallback=et}T.__boundDepthTexture=at}if(I.depthTexture&&!T.__autoAllocateDepthBuffer)if(G)for(let at=0;at<6;at++)Wt(T.__webglFramebuffer[at],I,at);else I.texture.mipmaps.length>0?Wt(T.__webglFramebuffer[0],I,0):Wt(T.__webglFramebuffer,I,0);else if(G){T.__webglDepthbuffer=[];for(let at=0;at<6;at++)if(e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[at]),T.__webglDepthbuffer[at]===void 0)T.__webglDepthbuffer[at]=i.createRenderbuffer(),ce(T.__webglDepthbuffer[at],I,!1);else{let et=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=T.__webglDepthbuffer[at];i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,xt)}}else if(I.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=i.createRenderbuffer(),ce(T.__webglDepthbuffer,I,!1);else{let et=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=T.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,xt),i.framebufferRenderbuffer(i.FRAMEBUFFER,et,i.RENDERBUFFER,xt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Ae(I,T,G){let at=n.get(I);T!==void 0&&Tt(at.__webglFramebuffer,I,I.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),G!==void 0&&ve(I)}function De(I){let T=I.texture,G=n.get(I),at=n.get(T);I.addEventListener("dispose",D),w(I);let et=I.textures,xt=I.isWebGLCubeRenderTarget===!0,St=et.length>1;if(St||(at.__webglTexture===void 0&&(at.__webglTexture=i.createTexture()),at.__version=T.version,a.memory.textures++),xt){G.__webglFramebuffer=[];for(let $=0;$<6;$++)if(T.mipmaps.length>0){G.__webglFramebuffer[$]=[];for(let j=0;j<T.mipmaps.length;j++)G.__webglFramebuffer[$][j]=i.createFramebuffer()}else G.__webglFramebuffer[$]=i.createFramebuffer()}else{if(T.mipmaps.length>0){G.__webglFramebuffer=[];for(let $=0;$<T.mipmaps.length;$++)G.__webglFramebuffer[$]=i.createFramebuffer()}else G.__webglFramebuffer=i.createFramebuffer();if(St)for(let $=0,j=et.length;$<j;$++){let yt=n.get(et[$]);yt.__webglTexture===void 0&&(yt.__webglTexture=i.createTexture(),a.memory.textures++)}if(I.samples>0&&gt(I)===!1){G.__webglMultisampledFramebuffer=i.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let $=0;$<et.length;$++){let j=et[$];G.__webglColorRenderbuffer[$]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,G.__webglColorRenderbuffer[$]);let yt=r.convert(j.format,j.colorSpace),Bt=r.convert(j.type),N=C(j.internalFormat,yt,Bt,j.normalized,j.colorSpace,I.isXRRenderTarget===!0),Q=Ve(I);i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,N,I.width,I.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+$,i.RENDERBUFFER,G.__webglColorRenderbuffer[$])}i.bindRenderbuffer(i.RENDERBUFFER,null),I.depthBuffer&&(G.__webglDepthRenderbuffer=i.createRenderbuffer(),ce(G.__webglDepthRenderbuffer,I,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(xt){e.bindTexture(i.TEXTURE_CUBE_MAP,at.__webglTexture),ye(i.TEXTURE_CUBE_MAP,T);for(let $=0;$<6;$++)if(T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)Tt(G.__webglFramebuffer[$][j],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,j);else Tt(G.__webglFramebuffer[$],I,T,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+$,0);S(T)?b(i.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(St){for(let $=0,j=et.length;$<j;$++){let yt=et[$],Bt=n.get(yt),N=i.TEXTURE_2D;(I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&(N=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(N,Bt.__webglTexture),ye(N,yt),Tt(G.__webglFramebuffer,I,yt,i.COLOR_ATTACHMENT0+$,N,0),S(yt)&&b(N)}e.unbindTexture()}else{let $=i.TEXTURE_2D;if((I.isWebGL3DRenderTarget||I.isWebGLArrayRenderTarget)&&($=I.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture($,at.__webglTexture),ye($,T),T.mipmaps.length>0)for(let j=0;j<T.mipmaps.length;j++)Tt(G.__webglFramebuffer[j],I,T,i.COLOR_ATTACHMENT0,$,j);else Tt(G.__webglFramebuffer,I,T,i.COLOR_ATTACHMENT0,$,0);S(T)?b($):T.mipmaps.length>0&&i.texParameteri($,i.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}I.depthBuffer&&ve(I)}function O(I){let T=I.textures;for(let G=0,at=T.length;G<at;G++){let et=T[G];if(S(et)&&et.mipmapsAutoUpdate===!0){let xt=P(I),St=n.get(et).__webglTexture;e.bindTexture(xt,St),b(xt),e.unbindTexture()}}}let rn=[];function Me(I){if(I.samples>0){if(gt(I)===!1){let T=I.textures,G=I.width,at=I.height,et=i.COLOR_BUFFER_BIT,xt=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,St=n.get(I),$=T.length>1;if($)for(let yt=0;yt<T.length;yt++)e.bindFramebuffer(i.FRAMEBUFFER,St.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,St.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,St.__webglMultisampledFramebuffer),I.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,St.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,St.__webglFramebuffer);for(let yt=0;yt<T.length;yt++){if(I.resolveDepthBuffer&&(I.depthBuffer&&(et|=i.DEPTH_BUFFER_BIT),I.stencilBuffer&&I.resolveStencilBuffer&&(et|=i.STENCIL_BUFFER_BIT)),$){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,St.__webglColorRenderbuffer[yt]);let Bt=n.get(T[yt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Bt,0)}i.blitFramebuffer(0,0,G,at,0,0,G,at,et,i.NEAREST),l===!0&&(rn.length=0,rn.push(i.COLOR_ATTACHMENT0+yt),I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&rn.push(xt),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,rn))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),$)for(let yt=0;yt<T.length;yt++){e.bindFramebuffer(i.FRAMEBUFFER,St.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.RENDERBUFFER,St.__webglColorRenderbuffer[yt]);let Bt=n.get(T[yt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,St.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+yt,i.TEXTURE_2D,Bt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,St.__webglMultisampledFramebuffer)}else if(I.depthBuffer&&I.storeMultisampledDepthBuffer===!1&&l){let T=I.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[T])}}}function Ve(I){return Math.min(s.maxSamples,I.samples)}function gt(I){let T=n.get(I);return I.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function en(I){let T=a.render.frame;h.get(I)!==T&&(h.set(I,T),I.update())}function $t(I,T){let G=I.colorSpace,at=I.format,et=I.type;return I.isCompressedTexture===!0||I.isVideoTexture===!0||G!==la&&G!==os&&(Re.getTransfer(G)===Be?(at!==bi||et!==Hn)&&ee("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):jt("WebGLTextures: Unsupported texture color space:",G)),T}function oe(I){return typeof HTMLImageElement<"u"&&I instanceof HTMLImageElement?(c.width=I.naturalWidth||I.width,c.height=I.naturalHeight||I.height):typeof VideoFrame<"u"&&I instanceof VideoFrame?(c.width=I.displayWidth,c.height=I.displayHeight):(c.width=I.width,c.height=I.height),c}this.allocateTextureUnit=te,this.resetTextureUnits=tt,this.getTextureUnits=pt,this.setTextureUnits=Lt,this.setTexture2D=Et,this.setTexture2DArray=Ft,this.setTexture3D=Yt,this.setTextureCube=Rt,this.rebindTextures=Ae,this.setupRenderTarget=De,this.updateRenderTargetMipmap=O,this.updateMultisampleRenderTarget=Me,this.setupDepthRenderbuffer=ve,this.setupFrameBufferTexture=Tt,this.useMultisampledRTT=gt,this.dispose=k}function Xy(i,t){function e(n,s=os){let r,a=Re.getTransfer(s);if(n===Hn)return i.UNSIGNED_BYTE;if(n===Ul)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Fl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===jh)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===tu)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Kh)return i.BYTE;if(n===$h)return i.SHORT;if(n===Br)return i.UNSIGNED_SHORT;if(n===Nl)return i.INT;if(n===Mi)return i.UNSIGNED_INT;if(n===ei)return i.FLOAT;if(n===Si)return i.HALF_FLOAT;if(n===eu)return i.ALPHA;if(n===nu)return i.RGB;if(n===bi)return i.RGBA;if(n===Ui)return i.DEPTH_COMPONENT;if(n===ki)return i.DEPTH_STENCIL;if(n===Ol)return i.RED;if(n===Bl)return i.RED_INTEGER;if(n===Cs)return i.RG;if(n===zl)return i.RG_INTEGER;if(n===kl)return i.RGBA_INTEGER;if(n===Wa||n===Xa||n===qa||n===Ya)if(a===Be)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Wa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Xa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===qa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Ya)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Wa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Xa)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===qa)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Ya)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Vl||n===Gl||n===Hl||n===Wl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Vl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Gl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Hl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Wl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Xl||n===ql||n===Yl||n===Ql||n===Zl||n===Qa||n===Jl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Xl||n===ql)return a===Be?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Yl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Ql)return r.COMPRESSED_R11_EAC;if(n===Zl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Qa)return r.COMPRESSED_RG11_EAC;if(n===Jl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Kl||n===$l||n===jl||n===tc||n===ec||n===nc||n===ic||n===sc||n===rc||n===ac||n===oc||n===lc||n===cc||n===hc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Kl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===$l)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===jl)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===tc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===ec)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===nc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ic)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===sc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===rc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ac)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===oc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===lc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===cc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===hc)return a===Be?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===uc||n===fc||n===dc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===uc)return a===Be?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===fc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===dc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===pc||n===mc||n===Za||n===gc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===pc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===mc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Za)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===gc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ks?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var qy=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Yy=`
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

}`,Ru=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new Ma(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new jn({vertexShader:qy,fragmentShader:Yy,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new sn(new qs(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Cu=class extends Fi{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,d=null,m=null,f=null,x=typeof XRWebGLBinding<"u",p=new Ru,g={},v=e.getContextAttributes(),S=null,b=null,P=[],C=[],y=new mt,E=null,w=null,M=new On;M.viewport=new We;let R=new On;R.viewport=new We;let D=[M,R],L=new Pl,U=null,k=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(K){let Et=P[K];return Et===void 0&&(Et=new Pr,P[K]=Et),Et.getTargetRaySpace()},this.getControllerGrip=function(K){let Et=P[K];return Et===void 0&&(Et=new Pr,P[K]=Et),Et.getGripSpace()},this.getHand=function(K){let Et=P[K];return Et===void 0&&(Et=new Pr,P[K]=Et),Et.getHandSpace()};function q(K){let Et=C.indexOf(K.inputSource);if(Et===-1)return;let Ft=P[Et];Ft!==void 0&&(Ft.update(K.inputSource,K.frame,c||a),Ft.dispatchEvent({type:K.type,data:K.inputSource}))}function V(){s.removeEventListener("select",q),s.removeEventListener("selectstart",q),s.removeEventListener("selectend",q),s.removeEventListener("squeeze",q),s.removeEventListener("squeezestart",q),s.removeEventListener("squeezeend",q),s.removeEventListener("end",V),s.removeEventListener("inputsourceschange",J);for(let K=0;K<P.length;K++){let Et=C[K];Et!==null&&(C[K]=null,P[K].disconnect(Et))}U=null,k=null,p.reset();for(let K in g)delete g[K];if(t.setRenderTarget(S),m=null,d=null,u=null,s=null,b=null,te.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(y.width,y.height,!1),w!==null){let K=w.camera;K.fov=w.fov,K.zoom=w.zoom,K.updateProjectionMatrix(),w=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(K){r=K,n.isPresenting===!0&&ee("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(K){o=K,n.isPresenting===!0&&ee("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(K){c=K},this.getBaseLayer=function(){return d!==null?d:m},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(s,e)),u},this.getFrame=function(){return f},this.getSession=function(){return s},this.setSession=async function(K){if(s=K,s!==null){if(S=t.getRenderTarget(),s.addEventListener("select",q),s.addEventListener("selectstart",q),s.addEventListener("selectend",q),s.addEventListener("squeeze",q),s.addEventListener("squeezestart",q),s.addEventListener("squeezeend",q),s.addEventListener("end",V),s.addEventListener("inputsourceschange",J),v.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(y),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ft=null,Yt=null,Rt=null;v.depth&&(Rt=v.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Ft=v.stencil?ki:Ui,Yt=v.stencil?Ks:Mi);let Qt={colorFormat:e.RGBA8,depthFormat:Rt,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(Qt),s.updateRenderState({layers:[d]}),t.setPixelRatio(1),t.setSize(d.textureWidth,d.textureHeight,!1),b=new Jn(d.textureWidth,d.textureHeight,{format:bi,type:Hn,depthTexture:new ss(d.textureWidth,d.textureHeight,Yt,void 0,void 0,void 0,void 0,void 0,void 0,Ft),stencilBuffer:v.stencil,colorSpace:t.outputColorSpace,samples:v.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let Ft={antialias:v.antialias,alpha:!0,depth:v.depth,stencil:v.stencil,framebufferScaleFactor:r};m=new XRWebGLLayer(s,e,Ft),s.updateRenderState({baseLayer:m}),t.setPixelRatio(1),t.setSize(m.framebufferWidth,m.framebufferHeight,!1),b=new Jn(m.framebufferWidth,m.framebufferHeight,{format:bi,type:Hn,colorSpace:t.outputColorSpace,stencilBuffer:v.stencil,resolveDepthBuffer:m.ignoreDepthValues===!1,resolveStencilBuffer:m.ignoreDepthValues===!1,storeMultisampledDepthBuffer:m.ignoreDepthValues===!1,storeMultisampledStencilBuffer:m.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await s.requestReferenceSpace(o),te.setContext(s),te.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return p.getDepthTexture()};function J(K){for(let Et=0;Et<K.removed.length;Et++){let Ft=K.removed[Et],Yt=C.indexOf(Ft);Yt>=0&&(C[Yt]=null,P[Yt].disconnect(Ft))}for(let Et=0;Et<K.added.length;Et++){let Ft=K.added[Et],Yt=C.indexOf(Ft);if(Yt===-1){for(let Qt=0;Qt<P.length;Qt++)if(Qt>=C.length){C.push(Ft),Yt=Qt;break}else if(C[Qt]===null){C[Qt]=Ft,Yt=Qt;break}if(Yt===-1)break}let Rt=P[Yt];Rt&&Rt.connect(Ft)}}function X(K,Et){Et===null?K.matrixWorld.copy(K.matrix):K.matrixWorld.multiplyMatrices(Et.matrixWorld,K.matrix),K.matrixWorldInverse.copy(K.matrixWorld).invert()}this.updateCamera=function(K){if(s===null)return;let Et=K.near,Ft=K.far;p.texture!==null&&(p.depthNear>0&&(Et=p.depthNear),p.depthFar>0&&(Ft=p.depthFar)),L.near=R.near=M.near=Et,L.far=R.far=M.far=Ft,(U!==L.near||k!==L.far)&&(s.updateRenderState({depthNear:L.near,depthFar:L.far}),U=L.near,k=L.far),L.layers.mask=K.layers.mask|6,M.layers.mask=L.layers.mask&-5,R.layers.mask=L.layers.mask&-3;let Yt=K.parent,Rt=L.cameras;X(L,Yt);for(let Qt=0;Qt<Rt.length;Qt++)X(Rt[Qt],Yt);L.projectionMatrix.copy(M.projectionMatrix),L.projectionMatrixInverse.copy(M.projectionMatrixInverse),w===null&&K.isPerspectiveCamera&&(w={camera:K,fov:K.fov,zoom:K.zoom}),tt(K,L,Yt)};function tt(K,Et,Ft){Ft===null?K.matrix.copy(Et.matrixWorld):(K.matrix.copy(Ft.matrixWorld),K.matrix.invert(),K.matrix.multiply(Et.matrixWorld)),K.matrix.decompose(K.position,K.quaternion,K.scale),K.updateMatrixWorld(!0),K.projectionMatrix.copy(Et.projectionMatrix),K.projectionMatrixInverse.copy(Et.projectionMatrixInverse),K.isPerspectiveCamera&&(K.fov=rl*2*Math.atan(1/K.projectionMatrix.elements[5]),K.zoom=1)}this.getCamera=function(){return L},this.getFoveation=function(){if(!(d===null&&m===null))return l},this.setFoveation=function(K){l=K,d!==null&&(d.fixedFoveation=K),m!==null&&m.fixedFoveation!==void 0&&(m.fixedFoveation=K)},this.hasDepthSensing=function(){return p.texture!==null},this.getDepthSensingMesh=function(){return p.getMesh(L)},this.getCameraTexture=function(K){return g[K]};let pt=null;function Lt(K,Et){if(h=Et.getViewerPose(c||a),f=Et,h!==null){let Ft=h.views;m!==null&&(t.setRenderTargetFramebuffer(b,m.framebuffer),t.setRenderTarget(b));let Yt=!1;Ft.length!==L.cameras.length&&(L.cameras.length=0,Yt=!0);for(let Kt=0;Kt<Ft.length;Kt++){let ye=Ft[Kt],Ce=null;if(m!==null)Ce=m.getViewport(ye);else{let _t=u.getViewSubImage(d,ye);Ce=_t.viewport,Kt===0&&(t.setRenderTargetTextures(b,_t.colorTexture,_t.depthStencilTexture),t.setRenderTarget(b))}let st=D[Kt];st===void 0&&(st=new On,st.layers.enable(Kt),st.viewport=new We,D[Kt]=st),st.matrix.fromArray(ye.transform.matrix),st.matrix.decompose(st.position,st.quaternion,st.scale),st.projectionMatrix.fromArray(ye.projectionMatrix),st.projectionMatrixInverse.copy(st.projectionMatrix).invert(),st.viewport.set(Ce.x,Ce.y,Ce.width,Ce.height),Kt===0&&(L.matrix.copy(st.matrix),L.matrix.decompose(L.position,L.quaternion,L.scale)),Yt===!0&&L.cameras.push(st)}let Rt=s.enabledFeatures;if(Rt&&Rt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Kt=u.getDepthInformation(Ft[0]);Kt&&Kt.isValid&&Kt.texture&&p.init(Kt,s.renderState)}if(Rt&&Rt.includes("camera-access")&&x){t.state.unbindTexture(),u=n.getBinding();for(let Kt=0;Kt<Ft.length;Kt++){let ye=Ft[Kt].camera;if(ye){let Ce=g[ye];Ce||(Ce=new Ma,g[ye]=Ce);let st=u.getCameraImage(ye);Ce.sourceTexture=st}}}}for(let Ft=0;Ft<P.length;Ft++){let Yt=C[Ft],Rt=P[Ft];Yt!==null&&Rt!==void 0&&Rt.update(Yt,Et,c||a)}pt&&pt(K,Et),Et.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Et}),f=null}let te=new xp;te.setAnimationLoop(Lt),this.setAnimationLoop=function(K){pt=K},this.dispose=function(){}}},Qy=new Ue,Ep=new ae;Ep.set(-1,0,0,0,1,0,0,0,1);function Zy(i,t){function e(p,g){p.matrixAutoUpdate===!0&&p.updateMatrix(),g.value.copy(p.matrix)}function n(p,g){g.color.getRGB(p.fogColor.value,hu(i)),g.isFog?(p.fogNear.value=g.near,p.fogFar.value=g.far):g.isFogExp2&&(p.fogDensity.value=g.density)}function s(p,g,v,S,b){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(p,g):g.isMeshLambertMaterial?(r(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(p,g),u(p,g)):g.isMeshPhongMaterial?(r(p,g),h(p,g),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(p,g),d(p,g),g.isMeshPhysicalMaterial&&m(p,g,b)):g.isMeshMatcapMaterial?(r(p,g),f(p,g)):g.isMeshDepthMaterial?r(p,g):g.isMeshDistanceMaterial?(r(p,g),x(p,g)):g.isMeshNormalMaterial?r(p,g):g.isLineBasicMaterial?(a(p,g),g.isLineDashedMaterial&&o(p,g)):g.isPointsMaterial?l(p,g,v,S):g.isSpriteMaterial?c(p,g):g.isShadowMaterial?(p.color.value.copy(g.color),p.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(p,g){p.opacity.value=g.opacity,g.color&&p.diffuse.value.copy(g.color),g.emissive&&p.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.bumpMap&&(p.bumpMap.value=g.bumpMap,e(g.bumpMap,p.bumpMapTransform),p.bumpScale.value=g.bumpScale,g.side===xn&&(p.bumpScale.value*=-1)),g.normalMap&&(p.normalMap.value=g.normalMap,e(g.normalMap,p.normalMapTransform),p.normalScale.value.copy(g.normalScale),g.side===xn&&p.normalScale.value.negate()),g.displacementMap&&(p.displacementMap.value=g.displacementMap,e(g.displacementMap,p.displacementMapTransform),p.displacementScale.value=g.displacementScale,p.displacementBias.value=g.displacementBias),g.emissiveMap&&(p.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,p.emissiveMapTransform)),g.specularMap&&(p.specularMap.value=g.specularMap,e(g.specularMap,p.specularMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest);let v=t.get(g),S=v.envMap,b=v.envMapRotation;S&&(p.envMap.value=S,p.envMapRotation.value.setFromMatrix4(Qy.makeRotationFromEuler(b)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&p.envMapRotation.value.premultiply(Ep),p.reflectivity.value=g.reflectivity,p.ior.value=g.ior,p.refractionRatio.value=g.refractionRatio),g.lightMap&&(p.lightMap.value=g.lightMap,p.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,p.lightMapTransform)),g.aoMap&&(p.aoMap.value=g.aoMap,p.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,p.aoMapTransform))}function a(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform))}function o(p,g){p.dashSize.value=g.dashSize,p.totalSize.value=g.dashSize+g.gapSize,p.scale.value=g.scale}function l(p,g,v,S){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.size.value=g.size*v,p.scale.value=S*.5,g.map&&(p.map.value=g.map,e(g.map,p.uvTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function c(p,g){p.diffuse.value.copy(g.color),p.opacity.value=g.opacity,p.rotation.value=g.rotation,g.map&&(p.map.value=g.map,e(g.map,p.mapTransform)),g.alphaMap&&(p.alphaMap.value=g.alphaMap,e(g.alphaMap,p.alphaMapTransform)),g.alphaTest>0&&(p.alphaTest.value=g.alphaTest)}function h(p,g){p.specular.value.copy(g.specular),p.shininess.value=Math.max(g.shininess,1e-4)}function u(p,g){g.gradientMap&&(p.gradientMap.value=g.gradientMap)}function d(p,g){p.metalness.value=g.metalness,g.metalnessMap&&(p.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,p.metalnessMapTransform)),p.roughness.value=g.roughness,g.roughnessMap&&(p.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,p.roughnessMapTransform)),g.envMap&&(p.envMapIntensity.value=g.envMapIntensity)}function m(p,g,v){p.ior.value=g.ior,g.diffuseRoughness>0&&(p.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(p.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,p.diffuseRoughnessMapTransform))),g.sheen>0&&(p.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),p.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(p.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,p.sheenColorMapTransform)),g.sheenRoughnessMap&&(p.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,p.sheenRoughnessMapTransform))),g.clearcoat>0&&(p.clearcoat.value=g.clearcoat,p.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(p.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,p.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(p.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===xn&&p.clearcoatNormalScale.value.negate())),g.dispersion>0&&(p.dispersion.value=g.dispersion),g.retroreflectivity>0&&(p.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(p.iridescence.value=g.iridescence,p.iridescenceIOR.value=g.iridescenceIOR,p.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,p.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(p.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,p.iridescenceMapTransform)),g.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),g.transmission>0&&(p.transmission.value=g.transmission,p.transmissionSamplerMap.value=v.texture,p.transmissionSamplerSize.value.set(v.width,v.height),g.transmissionMap&&(p.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,p.transmissionMapTransform)),p.thickness.value=g.thickness,g.thicknessMap&&(p.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=g.attenuationDistance,p.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(p.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(p.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=g.specularIntensity,p.specularColor.value.copy(g.specularColor),g.specularColorMap&&(p.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,p.specularColorMapTransform)),g.specularIntensityMap&&(p.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,p.specularIntensityMapTransform))}function f(p,g){g.matcap&&(p.matcap.value=g.matcap)}function x(p,g){let v=t.get(g).light;p.referencePosition.value.setFromMatrixPosition(v.matrixWorld),p.nearDistance.value=v.shadow.camera.near,p.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Jy(i,t,e,n){let s={},r={};function a(v,S){let b=S.program;n.uniformBlockBinding(v,b,s[v.id])}function o(v,S){let b=s[v.id];b===void 0&&(f(v),b=l(v),s[v.id]=b,v.addEventListener("dispose",p));let P=S.program;n.updateUBOMapping(v,P);let C=t.render.frame;r[v.id]!==C&&(c(v),r[v.id]=C)}function l(v){let S=i.createBuffer(),b=v.__size,P=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,S),i.bufferData(i.UNIFORM_BUFFER,b,P),i.bindBuffer(i.UNIFORM_BUFFER,null),S}function c(v){let S=s[v.id],b=v.uniforms,P=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,S);for(let C=0,y=b.length;C<y;C++){let E=b[C];if(Array.isArray(E))for(let w=0,M=E.length;w<M;w++)h(E[w],C,w,P);else h(E,C,0,P)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(v,S,b,P){if(d(v,S,b,P)===!0){let C=v.__offset,y=v.value;if(Array.isArray(y)){let E=0;for(let w=0;w<y.length;w++){let M=y[w],R=x(M,!0);u(M,v.__data,E),E+=R.storage/Float32Array.BYTES_PER_ELEMENT}}else u(y,v.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,C,v.__data)}}function u(v,S,b){typeof v=="number"||typeof v=="boolean"?S[b]=v:v.isMatrix3?(S[b]=v.elements[0],S[b+1]=v.elements[1],S[b+2]=v.elements[2],S[b+3]=0,S[b+4]=v.elements[3],S[b+5]=v.elements[4],S[b+6]=v.elements[5],S[b+7]=0,S[b+8]=v.elements[6],S[b+9]=v.elements[7],S[b+10]=v.elements[8],S[b+11]=0):ArrayBuffer.isView(v)?S.set(v.subarray(0,S.length-b),b):v.toArray(S,b)}function d(v,S,b,P){let C=v.value,y=S+"_"+b;if(Array.isArray(C)){P[y]===void 0&&(P[y]=[]);let E=P[y],w=!1;for(let M=0;M<C.length;M++)m(C[M],E,M)===!0&&(w=!0);return w}return m(C,P,y)}function m(v,S,b){if(S[b]===void 0)return typeof v=="number"||typeof v=="boolean"?S[b]=v:ArrayBuffer.isView(v)?S[b]=v.slice():S[b]=v.clone(),!0;{let P=S[b];if(typeof v=="number"||typeof v=="boolean"){if(P!==v)return S[b]=v,!0}else{if(ArrayBuffer.isView(v))return!0;if(P.equals(v)===!1)return P.copy(v),!0}}return!1}function f(v){let S=v.uniforms,b=0,P=16;for(let y=0,E=S.length;y<E;y++){let w=Array.isArray(S[y])?S[y]:[S[y]];for(let M=0,R=w.length;M<R;M++){let D=w[M],L=Array.isArray(D.value)?D.value:[D.value],U=Array.isArray(S[y])||Array.isArray(D.value),k=b;for(let V=0,J=L.length;V<J;V++){let X=L[V],tt=x(X,U),pt=b%P,Lt=pt%tt.boundary,te=pt+Lt;b+=Lt,te!==0&&P-te<tt.storage&&(b+=P-te),V===0&&(k=b),b+=tt.storage}let q=D.type==="int"?Int32Array:D.type==="uint"?Uint32Array:Float32Array;D.__data=new q((b-k)/Float32Array.BYTES_PER_ELEMENT),D.__offset=k}}let C=b%P;return C>0&&(b+=P-C),v.__size=b,v.__cache={},this}function x(v,S){let b={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(b.boundary=4,b.storage=4):v.isVector2?(b.boundary=8,b.storage=8):v.isVector3||v.isColor?(b.boundary=16,b.storage=12):v.isVector4?(b.boundary=16,b.storage=16):v.isMatrix3?(b.boundary=16,b.storage=48):v.isMatrix4?(b.boundary=16,b.storage=64):v.isTexture?ee("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(v)?(b.boundary=16,b.storage=v.byteLength):ee("WebGLRenderer: Unsupported uniform value type.",v),S===!0&&(b.boundary=16,b.storage=Math.ceil(b.storage/16)*16),b}function p(v){let S=v.target;S.removeEventListener("dispose",p),i.deleteBuffer(s[S.id]),delete s[S.id],delete r[S.id]}function g(){for(let v in s)i.deleteBuffer(s[v]);s={},r={}}return{bind:a,update:o,dispose:g}}var Ky=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Vi=null;function $y(){return Vi===null&&(Vi=new xa(Ky,16,16,Cs,Si),Vi.name="DFG_LUT",Vi.minFilter=Bn,Vi.magFilter=Bn,Vi.wrapS=Di,Vi.wrapT=Di,Vi.generateMipmaps=!1,Vi.needsUpdate=!0),Vi}var bc=class{constructor(t={}){let{canvas:e=Bd(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:m=Hn}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=a;let x=m,p=new Set([kl,zl,Bl]),g=new Set([Hn,Mi,Br,Ks,Ul,Fl]),v=new Uint32Array(4),S=new Int32Array(4),b={textures:[],min:[],max:[],resolution:[],intensity:[]},P=null,C=null,y=[],E=[],w=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=zi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let M=this,R=!1,D=null,L=null,U=null,k=null;this._outputColorSpace=Fn;let q=0,V=0,J=null,X=-1,tt=null,pt=new We,Lt=new We,te=null,K=new Ot(0),Et=0,Ft=e.width,Yt=e.height,Rt=1,Qt=null,qe=null,Kt=new We(0,0,Ft,Yt),ye=new We(0,0,Ft,Yt),Ce=!1,st=new bs,_t=new cl,ft=!1,Ut=!1,Tt=new Ue,ce=new z,Wt=new We,ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ae=!1;function De(){return J===null?Rt:1}let O=n;function rn(A,F){return e.getContext(A,F)}let Me,Ve,gt,en,$t,oe,I,T,G,at,et,xt,St,$,j,yt,Bt,N,Q,ot,ut,At,Ct;try{let A={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",me,!1),e.addEventListener("webglcontextrestored",Ht,!1),e.addEventListener("webglcontextcreationerror",Pt,!1),O===null){let F="webgl2";if(O=rn(F,A),O===null)throw rn(F)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}ne()}catch(A){throw e.removeEventListener("webglcontextlost",me,!1),e.removeEventListener("webglcontextrestored",Ht,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),jt("WebGLRenderer: "+A.message),A}function ne(){Me=new c_(O),Me.init(),ut=new Xy(O,Me),Ve=new $1(O,Me,t,ut),gt=new Hy(O,Me),Ve.reversedDepthBuffer&&d&&gt.buffers.depth.setReversed(!0),L=O.createFramebuffer(),U=O.createFramebuffer(),k=O.createFramebuffer(),en=new f_(O),$t=new Cy,oe=new Wy(O,Me,gt,$t,Ve,ut,en),I=new l_(M),T=new ug(O),At=new J1(O,T),G=new h_(O,T,en,At),at=new p_(O,G,T,At,en),N=new d_(O,Ve,oe),j=new j1($t),et=new Ry(M,I,Me,Ve,At,j),xt=new Zy(M,$t),St=new Iy,$=new Oy(Me),Bt=new Z1(M,I,gt,at,f,l),yt=new Gy(M,at,Ve),Ct=new Jy(O,en,Ve,gt),Q=new K1(O,Me,en),ot=new u_(O,Me,en),en.programs=et.programs,M.capabilities=Ve,M.extensions=Me,M.properties=$t,M.renderLists=St,M.shadowMap=yt,M.state=gt,M.info=en}x!==Hn&&(w=new g_(x,e.width,e.height,o,s,r));let lt=new Cu(M,O);this.xr=lt,this.getContext=function(){return O},this.getContextAttributes=function(){return O.getContextAttributes()},this.forceContextLoss=function(){let A=Me.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=Me.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return Rt},this.setPixelRatio=function(A){A===void 0||A===Rt||(Rt=A,this.setSize(Ft,Yt,!1))},this.getSize=function(A){return A.set(Ft,Yt)},this.setSize=function(A,F,Y=!0){if(lt.isPresenting){ee("WebGLRenderer: Can't change size while VR device is presenting.");return}Ft=A,Yt=F,e.width=Math.floor(A*Rt),e.height=Math.floor(F*Rt),Y===!0&&(e.style.width=A+"px",e.style.height=F+"px"),w!==null&&w.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(Ft*Rt,Yt*Rt).floor()},this.setDrawingBufferSize=function(A,F,Y){Ft=A,Yt=F,Rt=Y,e.width=Math.floor(A*Y),e.height=Math.floor(F*Y),w!==null&&w.setSize(e.width,e.height),this.setViewport(0,0,A,F)},this.setEffects=function(A){if(x===Hn){jt("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(A){for(let F=0;F<A.length;F++)if(A[F].isOutputPass===!0){ee("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}w.setEffects(A||[])},this.getCurrentViewport=function(A){return A.copy(pt)},this.getViewport=function(A){return A.copy(Kt)},this.setViewport=function(A,F,Y,H){A.isVector4?Kt.set(A.x,A.y,A.z,A.w):Kt.set(A,F,Y,H),gt.viewport(pt.copy(Kt).multiplyScalar(De()).round())},this.getScissor=function(A){return A.copy(ye)},this.setScissor=function(A,F,Y,H){A.isVector4?ye.set(A.x,A.y,A.z,A.w):ye.set(A,F,Y,H),gt.scissor(Lt.copy(ye).multiplyScalar(De()).round())},this.getScissorTest=function(){return Ce},this.setScissorTest=function(A){gt.setScissorTest(Ce=A)},this.setOpaqueSort=function(A){Qt=A},this.setTransparentSort=function(A){qe=A},this.getClearColor=function(A){return A.copy(Bt.getClearColor())},this.setClearColor=function(){Bt.setClearColor(...arguments)},this.getClearAlpha=function(){return Bt.getClearAlpha()},this.setClearAlpha=function(){Bt.setClearAlpha(...arguments)},this.clear=function(A=!0,F=!0,Y=!0){let H=0;if(A){let W=!1;if(J!==null){let bt=J.texture.format;W=p.has(bt)}if(W){let bt=J.texture.type,zt=g.has(bt),wt=Bt.getClearColor(),Dt=Bt.getClearAlpha(),qt=wt.r,re=wt.g,Ee=wt.b;zt?(v[0]=qt,v[1]=re,v[2]=Ee,v[3]=Dt,O.clearBufferuiv(O.COLOR,0,v)):(S[0]=qt,S[1]=re,S[2]=Ee,S[3]=Dt,O.clearBufferiv(O.COLOR,0,S))}else H|=O.COLOR_BUFFER_BIT}F&&(H|=O.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Y&&(H|=O.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),H!==0&&O.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(A){A.setRenderer(this),D=A},this.dispose=function(){e.removeEventListener("webglcontextlost",me,!1),e.removeEventListener("webglcontextrestored",Ht,!1),e.removeEventListener("webglcontextcreationerror",Pt,!1),w!==null&&w.dispose(),Bt.dispose(),St.dispose(),$.dispose(),oe.dispose(),$t.dispose(),I.dispose(),at.dispose(),G.dispose(),At.dispose(),Ct.dispose(),et.dispose(),lt.dispose(),lt.removeEventListener("sessionstart",ff),lt.removeEventListener("sessionend",df),Fs.stop()};function me(A){A.preventDefault(),ou("WebGLRenderer: Context Lost."),R=!0}function Ht(){ou("WebGLRenderer: Context Restored."),R=!1;let A=en.autoReset,F=yt.enabled,Y=yt.autoUpdate,H=yt.needsUpdate,W=yt.type;ne(),en.autoReset=A,yt.enabled=F,yt.autoUpdate=Y,yt.needsUpdate=H,yt.type=W}function Pt(A){jt("WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function ge(A){let F=A.target;F.removeEventListener("dispose",ge),an(F)}function an(A){fi(A),$t.remove(A)}function fi(A){let F=$t.get(A).programs;F!==void 0&&(F.forEach(function(Y){et.releaseProgram(Y)}),(A.isShaderMaterial||A.isNodeMaterial)&&et.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,Y,H,W,bt){F===null&&(F=ve);let zt=W.isMesh&&W.matrixWorld.determinantAffine()<0,wt=Zm(A,F,Y,H,W);gt.setMaterial(H,zt);let Dt=Y.index,qt=1;if(H.wireframe===!0){if(Dt=G.getWireframeAttribute(Y),Dt===void 0)return;qt=2}let re=Y.drawRange,Ee=Y.attributes.position,Gt=re.start*qt,Se=(re.start+re.count)*qt;bt!==null&&(Gt=Math.max(Gt,bt.start*qt),Se=Math.min(Se,(bt.start+bt.count)*qt)),Dt!==null?(Gt=Math.max(Gt,0),Se=Math.min(Se,Dt.count)):Ee!=null&&(Gt=Math.max(Gt,0),Se=Math.min(Se,Ee.count));let nn=Se-Gt;if(nn<0||nn===1/0)return;At.setup(W,H,wt,Y,Dt);let He,Ge=Q;if(Dt!==null&&(He=T.get(Dt),Ge=ot,Ge.setIndex(He)),W.isMesh)H.wireframe===!0?(gt.setLineWidth(H.wireframeLinewidth*De()),Ge.setMode(O.LINES)):Ge.setMode(O.TRIANGLES);else if(W.isLine){let bn=H.linewidth;bn===void 0&&(bn=1),gt.setLineWidth(bn*De()),W.isLineSegments?Ge.setMode(O.LINES):W.isLineLoop?Ge.setMode(O.LINE_LOOP):Ge.setMode(O.LINE_STRIP)}else W.isPoints?Ge.setMode(O.POINTS):W.isSprite&&Ge.setMode(O.TRIANGLES);if(W.isBatchedMesh)if(Me.get("WEBGL_multi_draw"))Ge.renderMultiDraw(W._multiDrawStarts,W._multiDrawCounts,W._multiDrawCount);else{let bn=W._multiDrawStarts,kt=W._multiDrawCounts,Un=W._multiDrawCount,Ne=Dt?T.get(Dt).bytesPerElement:1,Os=$t.get(H).currentProgram.getUniforms();for(let wn=0;wn<Un;wn++)Os.setValue(O,"_gl_DrawID",wn),Ge.render(bn[wn]/Ne,kt[wn])}else if(W.isInstancedMesh)Ge.renderInstances(Gt,nn,W.count);else if(Y.isInstancedBufferGeometry){let bn=Y._maxInstanceCount!==void 0?Y._maxInstanceCount:1/0,kt=Math.min(Y.instanceCount,bn);Ge.renderInstances(Gt,nn,kt)}else Ge.render(Gt,nn)};function uf(A,F,Y,H){D!==null&&A.isNodeMaterial&&D.setObject(H,A),ft===!0&&j.setState(A,Y,!1),A.transparent===!0&&A.side===Bi&&A.forceSinglePass===!1?(A.side=xn,A.needsUpdate=!0,Kr(A,F,H),A.side=Es,A.needsUpdate=!0,Kr(A,F,H),A.side=Bi):Kr(A,F,H)}this.compile=function(A,F,Y=null){Y===null&&(Y=A),D!==null&&D.renderStart(A,F,Y),C=$.get(Y),C.init(F),E.push(C),Y.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(C.pushLight(W),W.castShadow&&C.pushShadow(W))}),A!==Y&&A.traverseVisible(function(W){W.isLight&&W.layers.test(F.layers)&&(C.pushLight(W),W.castShadow&&C.pushShadow(W))}),C.setupLights(),D!==null&&D.updateLights(C.state.lightsArray),Ut=this.localClippingEnabled,ft=j.init(this.clippingPlanes,Ut),ft===!0&&j.setGlobalState(this.clippingPlanes,F),D!==null&&yt.render(C.state.shadowsArray,Y,F);let H=new Set;return A.traverse(function(W){if(!(W.isMesh||W.isPoints||W.isLine||W.isSprite))return;let bt=W.material;if(bt)if(Array.isArray(bt))for(let zt=0;zt<bt.length;zt++){let wt=bt[zt];uf(wt,Y,F,W),H.add(wt)}else uf(bt,Y,F,W),H.add(bt)}),C=E.pop(),D!==null&&D.renderEnd(),H},this.compileAsync=function(A,F,Y=null){let H=this.compile(A,F,Y);return new Promise(W=>{function bt(){if(H.forEach(function(zt){let Dt=$t.get(zt).currentProgram;(Dt===void 0||Dt.isReady())&&H.delete(zt)}),H.size===0){W(A);return}setTimeout(bt,10)}Me.get("KHR_parallel_shader_compile")!==null?bt():setTimeout(bt,10)})};let Jc=null;function Ym(A){Jc&&Jc(A)}function ff(){Fs.stop()}function df(){Fs.start()}let Fs=new xp;Fs.setAnimationLoop(Ym),typeof self<"u"&&Fs.setContext(self),this.setAnimationLoop=function(A){Jc=A,lt.setAnimationLoop(A),A===null?Fs.stop():Fs.start()},lt.addEventListener("sessionstart",ff),lt.addEventListener("sessionend",df),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){jt("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(R===!0)return;D!==null&&D.renderStart(A,F);let Y=lt.enabled===!0&&lt.isPresenting===!0,H=w!==null&&(J===null||Y)&&w.begin(M,J);if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(w===null||w.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(F),F=lt.getCamera()),A.isScene===!0&&A.onBeforeRender(M,A,F,J),C=$.get(A,E.length),C.init(F),C.state.textureUnits=oe.getTextureUnits(),E.push(C),Tt.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),F.isArrayCamera?_t.setFromArrayCamera(F):st.setFromProjectionMatrix(Tt,oi,F.reversedDepth),Ut=this.localClippingEnabled,ft=j.init(this.clippingPlanes,Ut),P=St.get(A,y.length),P.init(),y.push(P),this.info.render.frame++,lt.enabled===!0&&lt.isPresenting===!0){let zt=M.xr.getDepthSensingMesh();zt!==null&&Kc(zt,F,-1/0,M.sortObjects)}Kc(A,F,0,M.sortObjects),P.finish(),D!==null&&D.updateLights(C.state.lightsArray),M.sortObjects===!0&&P.sort(Qt,qe),Ae=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,Ae&&Bt.addToRenderList(P,A),this.info.autoReset===!0&&this.info.reset(),ft===!0&&j.beginShadows();let W=C.state.shadowsArray;if(yt.render(W,A,F),ft===!0&&j.endShadows(),(H&&w.hasRenderPass())===!1){let zt=P.opaque,wt=P.transmissive;if(C.setupLights(),F.isArrayCamera){let Dt=F.cameras;if(wt.length>0)for(let qt=0,re=Dt.length;qt<re;qt++){let Ee=Dt[qt];mf(zt,wt,A,Ee)}Ae&&Bt.render(A);for(let qt=0,re=Dt.length;qt<re;qt++){let Ee=Dt[qt];pf(P,A,Ee,Ee.viewport)}}else wt.length>0&&mf(zt,wt,A,F),Ae&&Bt.render(A),pf(P,A,F)}J!==null&&V===0&&(oe.updateMultisampleRenderTarget(J),oe.updateRenderTargetMipmap(J)),H&&w.end(M),A.isScene===!0&&A.onAfterRender(M,A,F),At.resetDefaultState(),X=-1,tt=null,E.pop(),E.length>0?(C=E[E.length-1],oe.setTextureUnits(C.state.textureUnits),ft===!0&&j.setGlobalState(M.clippingPlanes,C.state.camera)):C=null,y.pop(),y.length>0?P=y[y.length-1]:P=null,D!==null&&D.renderEnd()};function Kc(A,F,Y,H){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)Y=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)C.pushLight(A),A.castShadow&&C.pushShadow(A);else if(A.isSprite){let zt=F.isArrayCamera?_t:st;if(!A.frustumCulled||A.intersectsFrustum(zt)){H&&Wt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(Tt);let wt=at.update(A),Dt=A.material;Dt.visible&&P.push(A,wt,Dt,Y,Wt.z,null,F)}}else if(A.isMesh||A.isLine||A.isPoints){let zt=F.isArrayCamera?_t:st;if(!A.frustumCulled||A.intersectsFrustum(zt)){let wt=at.update(A),Dt=A.material;if(H&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Wt.copy(A.boundingSphere.center)):(wt.boundingSphere===null&&wt.computeBoundingSphere(),Wt.copy(wt.boundingSphere.center)),Wt.applyMatrix4(A.matrixWorld).applyMatrix4(Tt)),Array.isArray(Dt)){let qt=wt.groups;for(let re=0,Ee=qt.length;re<Ee;re++){let Gt=qt[re],Se=Dt[Gt.materialIndex];Se&&Se.visible&&P.push(A,wt,Se,Y,Wt.z,Gt,F)}}else Dt.visible&&P.push(A,wt,Dt,Y,Wt.z,null,F)}}}let bt=A.children;for(let zt=0,wt=bt.length;zt<wt;zt++)Kc(bt[zt],F,Y,H)}function pf(A,F,Y,H){let{opaque:W,transmissive:bt,transparent:zt}=A;C.setupLightsView(Y),ft===!0&&j.setGlobalState(M.clippingPlanes,Y),H&&gt.viewport(pt.copy(H)),W.length>0&&xo(W,F,Y),bt.length>0&&xo(bt,F,Y),zt.length>0&&xo(zt,F,Y),gt.buffers.depth.setTest(!0),gt.buffers.depth.setMask(!0),gt.buffers.color.setMask(!0),gt.setPolygonOffset(!1)}function mf(A,F,Y,H){if((Y.isScene===!0?Y.overrideMaterial:null)!==null)return;if(C.state.transmissionRenderTarget[H.id]===void 0){let Gt=Me.has("EXT_color_buffer_half_float")||Me.has("EXT_color_buffer_float");C.state.transmissionRenderTarget[H.id]=new Jn(1,1,{generateMipmaps:!0,type:Gt?Si:Hn,minFilter:Js,samples:Math.max(4,Ve.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Re.workingColorSpace})}let bt=C.state.transmissionRenderTarget[H.id],zt=H.viewport||pt;bt.setSize(zt.z*M.transmissionResolutionScale,zt.w*M.transmissionResolutionScale);let wt=M.getRenderTarget(),Dt=M.getActiveCubeFace(),qt=M.getActiveMipmapLevel();M.setRenderTarget(bt),M.getClearColor(K),Et=M.getClearAlpha(),Et<1&&M.setClearColor(16777215,.5),M.clear(),Ae&&Bt.render(Y);let re=M.toneMapping;M.toneMapping=zi;let Ee=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),C.setupLightsView(H),ft===!0&&j.setGlobalState(M.clippingPlanes,H),xo(A,Y,H),oe.updateMultisampleRenderTarget(bt),oe.updateRenderTargetMipmap(bt),Me.has("WEBGL_multisampled_render_to_texture")===!1){let Gt=!1;for(let Se=0,nn=F.length;Se<nn;Se++){let He=F[Se],{object:Ge,geometry:bn,material:kt,group:Un}=He;if(kt.side===Bi&&Ge.layers.test(H.layers)){let Ne=kt.side;kt.side=xn,kt.needsUpdate=!0,gf(Ge,Y,H,bn,kt,Un),kt.side=Ne,kt.needsUpdate=!0,Gt=!0}}Gt===!0&&(oe.updateMultisampleRenderTarget(bt),oe.updateRenderTargetMipmap(bt))}M.setRenderTarget(wt,Dt,qt),M.setClearColor(K,Et),Ee!==void 0&&(H.viewport=Ee),M.toneMapping=re}function xo(A,F,Y){let H=F.isScene===!0?F.overrideMaterial:null;for(let W=0,bt=A.length;W<bt;W++){let zt=A[W],{object:wt,geometry:Dt,group:qt}=zt,re=zt.material;re.allowOverride===!0&&H!==null&&(re=H),wt.layers.test(Y.layers)&&gf(wt,F,Y,Dt,re,qt)}}function gf(A,F,Y,H,W,bt){D!==null&&W.isNodeMaterial&&D.setObject(A,W),A.onBeforeRender(M,F,Y,H,W,bt),A.modelViewMatrix.multiplyMatrices(Y.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),W.onBeforeRender(M,F,Y,H,A,bt),W.transparent===!0&&W.side===Bi&&W.forceSinglePass===!1?(W.side=xn,W.needsUpdate=!0,M.renderBufferDirect(Y,F,H,W,A,bt),W.side=Es,W.needsUpdate=!0,M.renderBufferDirect(Y,F,H,W,A,bt),W.side=Bi):M.renderBufferDirect(Y,F,H,W,A,bt),A.onAfterRender(M,F,Y,H,W,bt)}function xf(A){let F=0;for(let Y of A)Y.texture!==null&&F++;return F}function Kr(A,F,Y){F.isScene!==!0&&(F=ve);let H=$t.get(A),W=C.state.lights,bt=C.state.shadowsArray,zt=W.state.version,wt=et.getParameters(A,W.state,bt,F,Y,C.state.lightProbeGridArray),Dt=et.getProgramCacheKey(wt),qt=H.programs;H.environment=A.isMeshStandardMaterial||A.isMeshLambertMaterial||A.isMeshPhongMaterial?F.environment:null,H.fog=F.fog;let re=A.isMeshStandardMaterial||A.isMeshLambertMaterial&&!A.envMap||A.isMeshPhongMaterial&&!A.envMap;H.envMap=I.get(A.envMap||H.environment,re),H.envMapRotation=H.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,qt===void 0&&(A.addEventListener("dispose",ge),qt=new Map,H.programs=qt,H.programVariants=new Map);let Ee=qt.get(Dt);if(Ee!==void 0){if(H.currentProgram===Ee&&H.lightsStateVersion===zt)return yf(A,wt),Ee}else wt.uniforms=et.getUniforms(A),D!==null&&A.isNodeMaterial&&D.build(A,Y,wt),A.onBeforeCompile(wt,M),Ee=et.acquireProgram(wt,Dt),qt.set(Dt,Ee),H.uniforms=wt.uniforms;let Gt=H.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(Gt.clippingPlanes=j.uniform),yf(A,wt),H.needsLights=Km(A),H.lightsStateVersion=zt,H.needsLights&&(Gt.ambientLightColor.value=W.state.ambient,Gt.sunLights.value=W.state.sun,Gt.sunLightShadows.value=W.state.sunShadow,Gt.directionalLights.value=W.state.directional,Gt.directionalLightShadows.value=W.state.directionalShadow,Gt.spotLights.value=W.state.spot,Gt.spotLightShadows.value=W.state.spotShadow,Gt.rectAreaLights.value=W.state.rectArea,Gt.ltc_1.value=W.state.rectAreaLTC1,Gt.ltc_2.value=W.state.rectAreaLTC2,Gt.pointLights.value=W.state.point,Gt.pointLightShadows.value=W.state.pointShadow,Gt.hemisphereLights.value=W.state.hemi,Gt.sunShadowMatrix.value=W.state.sunShadowMatrix,Gt.sunShadowCascade.value=W.state.sunShadowCascade,Gt.directionalShadowMatrix.value=W.state.directionalShadowMatrix,Gt.spotLightMatrix.value=W.state.spotLightMatrix,Gt.spotLightMap.value=W.state.spotLightMap,Gt.pointShadowMatrix.value=W.state.pointShadowMatrix),H.numLightProbeGrids=xf(C.state.lightProbeGridArray),H.currentProgram=Ee,H.uniformsList=null,Ee}function Qm(A,F,Y,H,W){let bt=$t.get(A),zt=bt.currentProgram.id+","+H+","+W,wt=bt.programVariants.get(zt);return wt===void 0?(wt=Kr(A,F,Y),bt.programVariants.set(zt,wt)):(bt.currentProgram=wt,bt.uniformsList=null,bt.outputColorSpace=H,bt.toneMapping=W),wt}function _f(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=kr.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function yf(A,F){let Y=$t.get(A);Y.outputColorSpace=F.outputColorSpace,Y.batching=F.batching,Y.batchingColor=F.batchingColor,Y.instancing=F.instancing,Y.instancingColor=F.instancingColor,Y.instancingMorph=F.instancingMorph,Y.skinning=F.skinning,Y.morphTargets=F.morphTargets,Y.morphNormals=F.morphNormals,Y.morphColors=F.morphColors,Y.morphTargetsCount=F.morphTargetsCount,Y.numClippingPlanes=F.numClippingPlanes,Y.numIntersection=F.numClipIntersection,Y.vertexAlphas=F.vertexAlphas,Y.vertexTangents=F.vertexTangents,Y.toneMapping=F.toneMapping}function Zm(A,F,Y,H,W){F.isScene!==!0&&(F=ve),oe.resetTextureUnits();let bt=F.fog,zt=H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial?F.environment:null,wt=J===null?M.outputColorSpace:J.isXRRenderTarget===!0?J.texture.colorSpace:Re.workingColorSpace,Dt=H.isMeshStandardMaterial||H.isMeshLambertMaterial&&!H.envMap||H.isMeshPhongMaterial&&!H.envMap,qt=I.get(H.envMap||zt,Dt),re=H.vertexColors===!0&&!!Y.attributes.color&&Y.attributes.color.itemSize===4,Ee=!!Y.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),Gt=!!Y.morphAttributes.position,Se=!!Y.morphAttributes.normal,nn=!!Y.morphAttributes.color,He=zi;H.toneMapped&&(J===null||J.isXRRenderTarget===!0)&&(He=M.toneMapping);let Ge=Y.morphAttributes.position||Y.morphAttributes.normal||Y.morphAttributes.color,bn=Ge!==void 0?Ge.length:0,kt=$t.get(H),Un=C.state.lights;if(ft===!0&&(Ut===!0||A!==tt)){let Ye=A===tt&&H.id===X;j.setState(H,A,Ye)}let Ne=!1,Os=!1;H.version===kt.__version?kt.needsLights&&kt.lightsStateVersion!==Un.state.version||W.isBatchedMesh&&kt.batching===!1||!W.isBatchedMesh&&kt.batching===!0||W.isBatchedMesh&&kt.batchingColor===!0&&W._colorsTexture===null||W.isBatchedMesh&&kt.batchingColor===!1&&W._colorsTexture!==null||W.isInstancedMesh&&kt.instancing===!1||!W.isInstancedMesh&&kt.instancing===!0||W.isSkinnedMesh&&kt.skinning===!1||!W.isSkinnedMesh&&kt.skinning===!0||W.isInstancedMesh&&kt.instancingColor===!0&&W.instanceColor===null||W.isInstancedMesh&&kt.instancingColor===!1&&W.instanceColor!==null||W.isInstancedMesh&&kt.instancingMorph===!0&&W.morphTexture===null||W.isInstancedMesh&&kt.instancingMorph===!1&&W.morphTexture!==null||kt.envMap!==qt||H.fog===!0&&kt.fog!==bt||kt.numClippingPlanes!==void 0&&(kt.numClippingPlanes!==j.numPlanes||kt.numIntersection!==j.numIntersection)||kt.vertexAlphas!==re||kt.vertexTangents!==Ee||kt.morphTargets!==Gt||kt.morphNormals!==Se||kt.morphColors!==nn||kt.morphTargetsCount!==bn||kt.numLightProbeGrids!==xf(C.state.lightProbeGridArray)?Ne=!0:(kt.outputColorSpace!==wt||kt.toneMapping!==He)&&(Os=!0):(Ne=!0,kt.__version=H.version);let wn=kt.currentProgram;(Ne===!0||Os===!0)&&(wn=Os===!0?Qm(H,F,W,wt,He):Kr(H,F,W),D&&H.isNodeMaterial&&D.onUpdateProgram(H,wn,kt));let _o=!1,ms=!1,Bs=!1,Ie=wn.getUniforms(),gn=kt.uniforms;if(gt.useProgram(wn.program)&&(_o=!0,ms=!0,Bs=!0),H.id!==X&&(X=H.id,ms=!0),_o||tt!==A){gt.buffers.depth.getReversed()&&A.reversedDepth!==!0&&(A._reversedDepth=!0,A.updateProjectionMatrix()),Ie.setValue(O,"projectionMatrix",A.projectionMatrix),Ie.setValue(O,"viewMatrix",A.matrixWorldInverse);let un=Ie.map.cameraPosition;un!==void 0&&un.setValue(O,ce.setFromMatrixPosition(A.matrixWorld)),Ve.logarithmicDepthBuffer&&Ie.setValue(O,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&Ie.setValue(O,"isOrthographic",A.isOrthographicCamera===!0),tt!==A&&(tt=A,ms=!0,Bs=!0)}if(kt.needsLights&&(Un.state.sunShadowMap.length>0&&Ie.setValue(O,"sunShadowMap",Un.state.sunShadowMap,oe),Un.state.directionalShadowMap.length>0&&Ie.setValue(O,"directionalShadowMap",Un.state.directionalShadowMap,oe),Un.state.spotShadowMap.length>0&&Ie.setValue(O,"spotShadowMap",Un.state.spotShadowMap,oe),Un.state.pointShadowMap.length>0&&Ie.setValue(O,"pointShadowMap",Un.state.pointShadowMap,oe)),W.isSkinnedMesh){Ie.setOptional(O,W,"bindMatrix"),Ie.setOptional(O,W,"bindMatrixInverse");let Ye=W.skeleton;Ye&&(Ye.boneTexture===null&&Ye.computeBoneTexture(),Ie.setValue(O,"boneTexture",Ye.boneTexture,oe))}W.isBatchedMesh&&(Ie.setOptional(O,W,"batchingTexture"),Ie.setValue(O,"batchingTexture",W._matricesTexture,oe),Ie.setOptional(O,W,"batchingIdTexture"),Ie.setValue(O,"batchingIdTexture",W._indirectTexture,oe),Ie.setOptional(O,W,"batchingColorTexture"),W._colorsTexture!==null&&Ie.setValue(O,"batchingColorTexture",W._colorsTexture,oe));let di=Y.morphAttributes;if((di.position!==void 0||di.normal!==void 0||di.color!==void 0)&&N.update(W,Y,wn),(ms||kt.receiveShadow!==W.receiveShadow)&&(kt.receiveShadow=W.receiveShadow,Ie.setValue(O,"receiveShadow",W.receiveShadow)),(H.isMeshStandardMaterial||H.isMeshLambertMaterial||H.isMeshPhongMaterial)&&H.envMap===null&&F.environment!==null&&(gn.envMapIntensity.value=F.environmentIntensity),gn.dfgLUT!==void 0&&(gn.dfgLUT.value=$y()),ms){if(Ie.setValue(O,"toneMappingExposure",M.toneMappingExposure),kt.needsLights&&Jm(gn,Bs),bt&&H.fog===!0&&xt.refreshFogUniforms(gn,bt),xt.refreshMaterialUniforms(gn,H,Rt,Yt,C.state.transmissionRenderTarget[A.id]),kt.needsLights&&kt.numLightProbeGrids>0){let Ye=b,un=0;for(let Pi of C.state.lightProbeGridArray)Pi.texture!==null&&(Ye.textures[un]=Pi.texture,Ye.min[un]=Pi.boundingBox.min,Ye.max[un]=Pi.boundingBox.max,Ye.resolution[un]=Pi.resolution,Ye.intensity[un]=Pi.intensity,un++);for(let Pi in Ye)Ye[Pi].length=un;gn.probesSH.value=Ye.textures,gn.probesMin.value=Ye.min,gn.probesMax.value=Ye.max,gn.probesResolution.value=Ye.resolution,gn.probesIntensity.value=Ye.intensity}kr.upload(O,_f(kt),gn,oe)}if(H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(kr.upload(O,_f(kt),gn,oe),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&Ie.setValue(O,"center",W.center),Ie.setValue(O,"modelViewMatrix",W.modelViewMatrix),Ie.setValue(O,"normalMatrix",W.normalMatrix),Ie.setValue(O,"modelMatrix",W.matrixWorld),H.uniformsGroups!==void 0){let Ye=H.uniformsGroups;for(let un=0,Pi=Ye.length;un<Pi;un++){let Mf=Ye[un];Ct.update(Mf,wn),Ct.bind(Mf,wn)}}return wn}function Jm(A,F){A.ambientLightColor.needsUpdate=F,A.sunLights.needsUpdate=F,A.sunLightShadows.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function Km(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return V},this.getRenderTarget=function(){return J},this.setRenderTargetTextures=function(A,F,Y){let H=$t.get(A);H.__autoAllocateDepthBuffer=A.resolveDepthBuffer===!1,H.__autoAllocateDepthBuffer===!1&&(H.__useRenderToTexture=!1),$t.get(A.texture).__webglTexture=F,$t.get(A.depthTexture).__webglTexture=H.__autoAllocateDepthBuffer?void 0:Y,H.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(A,F){let Y=$t.get(A);Y.__webglFramebuffer=F,Y.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,Y=0){J=A,q=F,V=Y;let H=null,W=!1,bt=!1;if(A){let wt=$t.get(A);if(wt.__useDefaultFramebuffer!==void 0){gt.bindFramebuffer(O.FRAMEBUFFER,wt.__webglFramebuffer),pt.copy(A.viewport),Lt.copy(A.scissor),te=A.scissorTest,gt.viewport(pt),gt.scissor(Lt),gt.setScissorTest(te),X=-1;return}else if(wt.__webglFramebuffer===void 0)oe.setupRenderTarget(A);else if(wt.__hasExternalTextures)oe.rebindTextures(A,$t.get(A.texture).__webglTexture,$t.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let re=A.depthTexture;if(wt.__boundDepthTexture!==re){if(re!==null&&$t.has(re)&&(A.width!==re.image.width||A.height!==re.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");oe.setupDepthRenderbuffer(A)}}let Dt=A.texture;(Dt.isData3DTexture||Dt.isDataArrayTexture||Dt.isCompressedArrayTexture)&&(bt=!0);let qt=$t.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(qt[F])?H=qt[F][Y]:H=qt[F],W=!0):A.samples>0&&oe.useMultisampledRTT(A)===!1?H=$t.get(A).__webglMultisampledFramebuffer:Array.isArray(qt)?H=qt[Y]:H=qt,pt.copy(A.viewport),Lt.copy(A.scissor),te=A.scissorTest}else pt.copy(Kt).multiplyScalar(Rt).round(),Lt.copy(ye).multiplyScalar(Rt).round(),te=Ce;if(Y!==0&&(H=L),gt.bindFramebuffer(O.FRAMEBUFFER,H)&&gt.drawBuffers(A,H),gt.viewport(pt),gt.scissor(Lt),gt.setScissorTest(te),W){let wt=$t.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_CUBE_MAP_POSITIVE_X+F,wt.__webglTexture,Y)}else if(bt){let wt=F;for(let Dt=0;Dt<A.textures.length;Dt++){let qt=$t.get(A.textures[Dt]);O.framebufferTextureLayer(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0+Dt,qt.__webglTexture,Y,wt)}}else if(A!==null&&Y!==0){let wt=$t.get(A.texture);O.framebufferTexture2D(O.FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,wt.__webglTexture,Y)}X=-1};function vf(A){let F=$t.get(A);return(F.__readFormat!==A.format||F.__readType!==A.type)&&(F.__readFormat=A.format,F.__readType=A.type,F.__formatReadable=Ve.textureFormatReadable(A.format),F.__typeReadable=Ve.textureTypeReadable(A.type)),F}this.readRenderTargetPixels=function(A,F,Y,H,W,bt,zt,wt=0){if(!(A&&A.isWebGLRenderTarget)){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Dt=$t.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&zt!==void 0&&(Dt=Dt[zt]),Array.isArray(Dt)&&(Dt=Dt[0]),Dt){let qt=gt.getBoundFramebuffer(O.READ_FRAMEBUFFER);gt.bindFramebuffer(O.READ_FRAMEBUFFER,Dt);try{let re=A.textures[wt],Ee=re.format,Gt=re.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+wt);let Se=vf(re);if(Se.__formatReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Se.__typeReadable===!1){jt("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-H&&Y>=0&&Y<=A.height-W&&O.readPixels(F,Y,H,W,ut.convert(Ee),ut.convert(Gt),bt)}finally{gt.bindFramebuffer(O.READ_FRAMEBUFFER,qt)}}},this.readRenderTargetPixelsAsync=async function(A,F,Y,H,W,bt,zt,wt=0){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Dt=$t.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&zt!==void 0&&(Dt=Dt[zt]),Array.isArray(Dt)&&(Dt=Dt[0]),Dt)if(F>=0&&F<=A.width-H&&Y>=0&&Y<=A.height-W){let qt=gt.getBoundFramebuffer(O.READ_FRAMEBUFFER);gt.bindFramebuffer(O.READ_FRAMEBUFFER,Dt);let re=A.textures[wt],Ee=re.format,Gt=re.type;A.textures.length>1&&O.readBuffer(O.COLOR_ATTACHMENT0+wt);let Se=vf(re);if(Se.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Se.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let nn=O.createBuffer();O.bindBuffer(O.PIXEL_PACK_BUFFER,nn),O.bufferData(O.PIXEL_PACK_BUFFER,bt.byteLength,O.STREAM_READ),O.readPixels(F,Y,H,W,ut.convert(Ee),ut.convert(Gt),0),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),gt.bindFramebuffer(O.READ_FRAMEBUFFER,qt);let He=O.fenceSync(O.SYNC_GPU_COMMANDS_COMPLETE,0);return O.flush(),await kd(O,He,4),O.bindBuffer(O.PIXEL_PACK_BUFFER,nn),O.getBufferSubData(O.PIXEL_PACK_BUFFER,0,bt),O.bindBuffer(O.PIXEL_PACK_BUFFER,null),O.deleteBuffer(nn),O.deleteSync(He),bt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(A,F=null,Y=0){let H=Math.pow(2,-Y),W=Math.floor(A.image.width*H),bt=Math.floor(A.image.height*H),zt=F!==null?F.x:0,wt=F!==null?F.y:0;oe.setTexture2D(A,0),gt.activeTexture(O.TEXTURE0),O.copyTexSubImage2D(O.TEXTURE_2D,Y,0,0,zt,wt,W,bt),gt.unbindTexture()},this.copyTextureToTexture=function(A,F,Y=null,H=null,W=0,bt=0){let zt,wt,Dt,qt,re,Ee,Gt,Se,nn,He=A.isCompressedTexture?A.mipmaps[bt]:A.image;if(Y!==null)zt=Y.max.x-Y.min.x,wt=Y.max.y-Y.min.y,Dt=Y.isBox3?Y.max.z-Y.min.z:1,qt=Y.min.x,re=Y.min.y,Ee=Y.isBox3?Y.min.z:0;else{let Ie=Math.pow(2,-W);zt=Math.floor(A.width*Ie),wt=Math.floor(A.height*Ie),A.isDataArrayTexture?Dt=He.depth:A.isData3DTexture?Dt=Math.floor(He.depth*Ie):Dt=1,qt=0,re=0,Ee=0}H!==null?(Gt=H.x,Se=H.y,nn=H.z):(Gt=0,Se=0,nn=0);let Ge=ut.convert(F.format),bn=ut.convert(F.type),kt;F.isData3DTexture?(oe.setTexture3D(F,0),kt=O.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(oe.setTexture2DArray(F,0),kt=O.TEXTURE_2D_ARRAY):(oe.setTexture2D(F,0),kt=O.TEXTURE_2D),gt.activeTexture(O.TEXTURE0),gt.pixelStorei(O.UNPACK_FLIP_Y_WEBGL,F.flipY),gt.pixelStorei(O.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),gt.pixelStorei(O.UNPACK_ALIGNMENT,F.unpackAlignment);let Un=gt.getParameter(O.UNPACK_ROW_LENGTH),Ne=gt.getParameter(O.UNPACK_IMAGE_HEIGHT),Os=gt.getParameter(O.UNPACK_SKIP_PIXELS),wn=gt.getParameter(O.UNPACK_SKIP_ROWS),_o=gt.getParameter(O.UNPACK_SKIP_IMAGES);gt.pixelStorei(O.UNPACK_ROW_LENGTH,He.width),gt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,He.height),gt.pixelStorei(O.UNPACK_SKIP_PIXELS,qt),gt.pixelStorei(O.UNPACK_SKIP_ROWS,re),gt.pixelStorei(O.UNPACK_SKIP_IMAGES,Ee);let ms=A.isDataArrayTexture||A.isData3DTexture,Bs=F.isDataArrayTexture||F.isData3DTexture;if(A.isDepthTexture){let Ie=$t.get(A),gn=$t.get(F),di=$t.get(Ie.__renderTarget),Ye=$t.get(gn.__renderTarget);gt.bindFramebuffer(O.READ_FRAMEBUFFER,di.__webglFramebuffer),gt.bindFramebuffer(O.DRAW_FRAMEBUFFER,Ye.__webglFramebuffer);for(let un=0;un<Dt;un++)ms&&(O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,$t.get(A).__webglTexture,W,Ee+un),O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,$t.get(F).__webglTexture,bt,nn+un)),O.blitFramebuffer(qt,re,qt+zt,re+wt,Gt,Se,Gt+zt,Se+wt,O.DEPTH_BUFFER_BIT,O.NEAREST);gt.bindFramebuffer(O.READ_FRAMEBUFFER,null),gt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else if(W!==0||A.isRenderTargetTexture||$t.has(A)){let Ie=$t.get(A),gn=$t.get(F);gt.bindFramebuffer(O.READ_FRAMEBUFFER,U),gt.bindFramebuffer(O.DRAW_FRAMEBUFFER,k);for(let di=0;di<Dt;di++)ms?O.framebufferTextureLayer(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,Ie.__webglTexture,W,Ee+di):O.framebufferTexture2D(O.READ_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,Ie.__webglTexture,W),Bs?O.framebufferTextureLayer(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,gn.__webglTexture,bt,nn+di):O.framebufferTexture2D(O.DRAW_FRAMEBUFFER,O.COLOR_ATTACHMENT0,O.TEXTURE_2D,gn.__webglTexture,bt),W!==0?O.blitFramebuffer(qt,re,qt+zt,re+wt,Gt,Se,Gt+zt,Se+wt,O.COLOR_BUFFER_BIT,O.NEAREST):Bs?O.copyTexSubImage3D(kt,bt,Gt,Se,nn+di,qt,re,zt,wt):O.copyTexSubImage2D(kt,bt,Gt,Se,qt,re,zt,wt);gt.bindFramebuffer(O.READ_FRAMEBUFFER,null),gt.bindFramebuffer(O.DRAW_FRAMEBUFFER,null)}else Bs?A.isDataTexture||A.isData3DTexture?O.texSubImage3D(kt,bt,Gt,Se,nn,zt,wt,Dt,Ge,bn,He.data):F.isCompressedArrayTexture?O.compressedTexSubImage3D(kt,bt,Gt,Se,nn,He.width,He.height,Dt,Ge,He.data):O.texSubImage3D(kt,bt,Gt,Se,nn,zt,wt,Dt,Ge,bn,He):A.isDataTexture?O.texSubImage2D(O.TEXTURE_2D,bt,Gt,Se,zt,wt,Ge,bn,He.data):A.isCompressedTexture?O.compressedTexSubImage2D(O.TEXTURE_2D,bt,Gt,Se,He.width,He.height,Ge,He.data):O.texSubImage2D(O.TEXTURE_2D,bt,Gt,Se,zt,wt,Ge,bn,He);gt.pixelStorei(O.UNPACK_ROW_LENGTH,Un),gt.pixelStorei(O.UNPACK_IMAGE_HEIGHT,Ne),gt.pixelStorei(O.UNPACK_SKIP_PIXELS,Os),gt.pixelStorei(O.UNPACK_SKIP_ROWS,wn),gt.pixelStorei(O.UNPACK_SKIP_IMAGES,_o),bt===0&&F.generateMipmaps===!0&&F.mipmapsAutoUpdate===!0&&O.generateMipmap(kt),gt.unbindTexture()},this.initRenderTarget=function(A){$t.get(A).__webglFramebuffer===void 0&&oe.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?oe.setTextureCube(A,0):A.isData3DTexture?oe.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?oe.setTexture2DArray(A,0):oe.setTexture2D(A,0),gt.unbindTexture()},this.resetState=function(){q=0,V=0,J=null,gt.reset(),At.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return oi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Re._getDrawingBufferColorSpace(t),e.unpackColorSpace=Re._getUnpackColorSpace()}};var rt=Math.PI*2,ht=(i,t=0,e=1)=>i<t?t:i>e?e:i,dt=(i,t,e)=>i+(t-i)*e,ze=(i,t,e)=>(e=ht((e-i)/(t-i)),e*e*(3-2*e)),ie=(i,t,e,n)=>i+(t-i)*(1-Math.exp(-e*n)),B=(i=1,t)=>t===void 0?Math.random()*i:i+Math.random()*(t-i),Mn=i=>i[Math.random()*i.length|0];function _n(i){return()=>(i=i*16807%2147483647)/2147483647}var Rp=new Map;function Ac(i){if(i&&i.length===3&&typeof i!="string")return i;let t=Rp.get(i);if(!t){let e=new Ot(i);t=[e.r,e.g,e.b],Rp.set(i,t)}return t}var Xt=(i,t,e)=>(i=Ac(i),t=Ac(t),[dt(i[0],t[0],e),dt(i[1],t[1],e),dt(i[2],t[2],e)]),Pu=new Ue,Cp=new ae,Hi=new z,jy=new Vn,tv=new vi,ev=new z;function Xe(i,t,e,n=!1,s=!1){let r=[],a=[],o=n?i:i+1,l=s?t:t+1;for(let c=0;c<l;c++)for(let h=0;h<o;h++){let u=e(h/i,c/t);r.push(u[0],u[1],u[2])}for(let c=0;c<t;c++)for(let h=0;h<i;h++){let u=(h+1)%o,d=(c+1)%l,m=c*o+h,f=c*o+u,x=d*o+u,p=d*o+h;a.push(m,f,p,f,x,p)}return nv(r,a)}function nv(i,t){let e=0,n=0,s=0,r=0,a=i.length/3;for(let c=0;c<i.length;c+=3)n+=i[c],s+=i[c+1],r+=i[c+2];n/=a,s/=a,r/=a;let o=new Float32Array(i.length);for(let c=0;c<t.length;c+=3){let h=t[c]*3,u=t[c+1]*3,d=t[c+2]*3,m=i[h]-n,f=i[h+1]-s,x=i[h+2]-r,p=i[u]-n,g=i[u+1]-s,v=i[u+2]-r,S=i[d]-n,b=i[d+1]-s,P=i[d+2]-r;e+=m*(g*P-v*b)-f*(p*P-v*S)+x*(p*b-g*S);let C=p-m,y=g-f,E=v-x,w=S-m,M=b-f,R=P-x,D=y*R-E*M,L=E*w-C*R,U=C*M-y*w;for(let k of[h,u,d])o[k]+=D,o[k+1]+=L,o[k+2]+=U}let l=e<0?-1:1;if(l<0)for(let c=0;c<t.length;c+=3){let h=t[c];t[c]=t[c+1],t[c+1]=h}for(let c=0;c<o.length;c+=3){let h=Math.hypot(o[c],o[c+1],o[c+2])||1;o[c]*=l/h,o[c+1]*=l/h,o[c+2]*=l/h}return{p:i,n:o,i:t}}function Wi(i){let t=i.n.map(n=>-n),e=i.i.slice();for(let n=0;n<e.length;n+=3){let s=e[n];e[n]=e[n+1],e[n+1]=s}return{p:i.p,n:t,i:e}}var nt=(i,t=i,e=i,n=24,s=14)=>{let r=[],a=[],o=[];for(let l=0;l<=s;l++)for(let c=0;c<=n;c++){let h=l/s*Math.PI,u=c/n*rt,d=Math.sin(h)*Math.cos(u),m=Math.cos(h),f=Math.sin(h)*Math.sin(u);r.push(d*i,m*t,f*e);let x=Math.hypot(d/i,m/t,f/e);a.push(d/i/x,m/t/x,f/e/x)}for(let l=0;l<s;l++)for(let c=0;c<n;c++){let h=l*(n+1)+c,u=h+1,d=h+n+1,m=d+1;o.push(h,u,d,u,m,d)}return{p:r,n:a,i:o}};function ue(i,t=28,e=1,n){let s=i;if(e>1){s=[];let a=o=>i[ht(o,0,i.length-1)];for(let o=0;o<i.length-1;o++)for(let l=0;l<e;l++){let c=l/e,h=a(o-1),u=a(o),d=a(o+1),m=a(o+2);s.push([0,1].map(f=>.5*(2*u[f]+(d[f]-h[f])*c+(2*h[f]-5*u[f]+4*d[f]-m[f])*c*c+(3*u[f]-h[f]-3*d[f]+m[f])*c*c*c)))}s.push(i[i.length-1])}let r=s.length-1;return Xe(t,r,(a,o)=>{let[l,c]=s[Math.round(o*r)],h=a*rt;return n&&([l,c]=n(h,o,l,c)),l=Math.max(l,5e-4),[Math.sin(h)*l,c,Math.cos(h)*l]},!0)}var ni=(i,t,e=32,n=12,s=1,r)=>Xe(e,n,(a,o)=>{let l=a*rt*s,c=o*rt,h=t;return r&&(h=r(l,c,t)),[Math.cos(l)*(i+h*Math.cos(c)),Math.sin(l)*(i+h*Math.cos(c)),h*Math.sin(c)]},s===1,!0);function Vt(i,t=20,e=.05,n=8){let s=typeof e=="function"?e:()=>e,r=[],a=[],o=[],l=[],c=3;for(let m=0;m<=t;m++)r.push(new z(...i(m/t)));for(let m=0;m<=t;m++)a.push(r[Math.min(t,m+1)].clone().sub(r[Math.max(0,m-1)]).normalize());let h=Math.abs(a[0].y)<.9?new z(0,1,0):new z(1,0,0);for(let m=0;m<=t;m++)h=h.clone().addScaledVector(a[m],-h.dot(a[m])).normalize(),o.push(h),l.push(a[m].clone().cross(h));let u=[];for(let m=c;m>=1;m--){let f=m/c*Math.PI/2;u.push([0,-Math.sin(f)*s(0),Math.cos(f)*s(0)])}for(let m=0;m<=t;m++)u.push([m,0,s(m/t)]);for(let m=1;m<=c;m++){let f=m/c*Math.PI/2;u.push([t,Math.sin(f)*s(1),Math.cos(f)*s(1)])}let d=u.length-1;return Xe(n,d,(m,f)=>{let[x,p,g]=u[Math.round(f*d)],v=m*rt,S=Math.max(g,4e-4),b=Math.cos(v)*S,P=Math.sin(v)*S,C=r[x],y=a[x],E=o[x],w=l[x];return[C.x+y.x*p+E.x*b+w.x*P,C.y+y.y*p+E.y*b+w.y*P,C.z+y.z*p+E.z*b+w.z*P]},!0)}var Wr=(i,t,e=12)=>Vt(n=>[0,-t*n,0],1,i,e);function Te(i,t,e,n=.1,s=3,r=1){let a=[],o=[],l=[],c=i/2-n,h=t/2-n,u=e/2-n,d=g=>{let v=[];for(let b=0;b<=s;b++)v.push([-g,-Math.cos(b/s*Math.PI/2)]);let S=Math.max(1,Math.round(g*2/r));for(let b=1;b<S;b++)v.push([dt(-g,g,b/S),0]);for(let b=0;b<=s;b++)v.push([g,Math.sin(b/s*Math.PI/2)]);return v},m=d(c),f=d(h),x=d(u),p=(g,v,S)=>{let b=a.length/3,P=g.length;for(let C of v)for(let y of g){let[E,w]=S(y,C),M=Math.hypot(...w)||1;o.push(w[0]/M,w[1]/M,w[2]/M),a.push(E[0]+w[0]/M*n,E[1]+w[1]/M*n,E[2]+w[2]/M*n)}for(let C=0;C<v.length-1;C++)for(let y=0;y<P-1;y++){let E=b+C*P+y,w=E+1,M=E+P,R=M+1;l.push(E,w,M,w,R,M)}};for(let g of[1,-1])p(g>0?m:m.slice().reverse(),f,(v,S)=>[[v[0],S[0],g*u],[v[1],S[1],g]]),p(g>0?x.slice().reverse():x,f,(v,S)=>[[g*c,S[0],v[0]],[g,S[1],v[1]]]),p(m,g>0?x.slice().reverse():x,(v,S)=>[[v[0],g*h,S[0]],[v[1],g,S[1]]]);return{p:a,n:o,i:l}}function zn(i,t,e=.04,n=10,s=3){let r=new Ca(i,{depth:t,bevelEnabled:e>0,bevelThickness:e,bevelSize:e,bevelSegments:s,curveSegments:n}),a=Array.from(r.attributes.position.array),o=Array.from(r.attributes.normal.array);for(let c=2;c<a.length;c+=3)a[c]-=t/2;let l=[];for(let c=0;c<a.length/3;c++)l.push(c);return{p:a,n:o,i:l}}var iv=(i=1)=>{let t=new En;return t.moveTo(0,-.55*i),t.bezierCurveTo(-.95*i,.02*i,-.62*i,.72*i,0,.3*i),t.bezierCurveTo(.62*i,.72*i,.95*i,.02*i,0,-.55*i),t},Rc=(i=1,t=.52,e=5)=>{let n=new En;for(let s=0;s<e*2;s++){let r=Math.PI/2+s*Math.PI/e,a=s%2?i*t:i;n[s?"lineTo":"moveTo"](Math.cos(r)*a,Math.sin(r)*a)}return n.closePath(),n},cn=(i,t=.12)=>zn(iv(i),i*t,i*.16,10,3),ii=(i,t=.12,e=.55,n=5)=>zn(Rc(i*.84,e,n),i*t,i*.16,2,3),ct=class{constructor(){this.p=[],this.n=[],this.c=[],this.m=[],this.i=[]}add(t,e,n={}){let s=n.scale===void 0?[1,1,1]:typeof n.scale=="number"?[n.scale,n.scale,n.scale]:n.scale,r=n.rot||[0,0,0],a=n.at||[0,0,0];Pu.compose(Hi.set(...a),jy.setFromEuler(tv.set(r[0],r[1],r[2],"YXZ")),ev.set(...s)),Cp.getNormalMatrix(Pu);let o=this.p.length/3,l=n.rough??.42,c=n.glow??0,h=typeof e=="function"?e:null,u=h?null:Ac(e),d=s[0]*s[1]*s[2]<0;for(let m=0;m<t.p.length;m+=3){let f=t.p[m],x=t.p[m+1],p=t.p[m+2],g=h?Ac(h(f,x,p,t.n[m],t.n[m+1],t.n[m+2])):u;Hi.set(f,x,p).applyMatrix4(Pu),this.p.push(Hi.x,Hi.y,Hi.z);let v=1;n.ao&&(v=dt(n.ao[2],1,ze(n.ao[0],n.ao[1],Hi.y))),Hi.set(t.n[m],t.n[m+1],t.n[m+2]).applyMatrix3(Cp).normalize(),this.n.push(Hi.x,Hi.y,Hi.z),this.c.push(g[0]*v,g[1]*v*(v<1?.97:1),g[2]*v),this.m.push(l,c)}for(let m=0;m<t.i.length;m+=3)d?this.i.push(o+t.i[m],o+t.i[m+2],o+t.i[m+1]):this.i.push(o+t.i[m],o+t.i[m+1],o+t.i[m+2]);return this}build(){let t=new Kn;return t.setAttribute("position",new Ze(this.p,3)),t.setAttribute("normal",new Ze(this.n,3)),t.setAttribute("color",new Ze(this.c,3)),t.setAttribute("aM",new Ze(this.m,2)),t.setIndex(this.i),t}mesh(t=Pe,e=!0,n=!0){let s=new sn(this.build(),t);return s.castShadow=e,s.receiveShadow=n,s}},Ec={uRim:{value:.32},uLamp:{value:1}};function Cc(i={}){let t=new Ia({vertexColors:!0,roughness:1,metalness:0,...i});return t.onBeforeCompile=e=>{e.uniforms.uRim=Ec.uRim,e.uniforms.uLamp=Ec.uLamp,e.vertexShader=e.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 aM;varying vec2 vM;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vM=aM;`),e.fragmentShader=e.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vM;uniform float uRim;uniform float uLamp;`).replace("#include <roughnessmap_fragment>","float roughnessFactor=vM.x;").replace("#include <emissivemap_fragment>",`float fr=1.-saturate(dot(normal,normalize(vViewPosition)));
        totalEmissiveRadiance+=diffuseColor.rgb*(fr*fr*fr*uRim+vM.y*uLamp);`)},t.customProgramCacheKey=()=>"candy",t}var ja={c:{value:new Ot("#fff")},k:{value:0}};function Pp(){let i=Cc(),t=i.onBeforeCompile;return i.onBeforeCompile=e=>{t(e),e.uniforms.uLand=ja.c,e.uniforms.uLandK=ja.k,e.fragmentShader=e.fragmentShader.replace("uniform float uLamp;","uniform float uLamp;uniform vec3 uLand;uniform float uLandK;").replace("#include <color_fragment>",`#include <color_fragment>
float ll=dot(diffuseColor.rgb,vec3(.3,.5,.2));diffuseColor.rgb=mix(diffuseColor.rgb,uLand*(.3+ll*1.15),uLandK);`)},i.customProgramCacheKey=()=>"land",i}var Pe=Cc();var to={day:{land:"#ffffff",landK:0,top:"#2f9df0",mid:"#8fd6ff",low:"#ffeef6",sun:"#fff0d2",sunI:2.7,sky:"#bfe2ff",gnd:"#ffb9d0",hemiI:.62,env:.42,fog:"#cfeaff",lamp:.5,star:0,exp:.96},noon:{land:"#ffe0f0",landK:.06,top:"#4a9bff",mid:"#b6c8ff",low:"#ffdcee",sun:"#ffecc8",sunI:2.65,sky:"#cdd8ff",gnd:"#ffbcb6",hemiI:.64,env:.42,fog:"#dcdcff",lamp:.55,star:0,exp:.96},eve:{land:"#d596e6",landK:.86,top:"#5140bc",mid:"#c06ad4",low:"#ffb997",sun:"#ffcb94",sunI:2.3,sky:"#c39cff",gnd:"#ff8bb4",hemiI:.7,env:.38,fog:"#cf8bd4",lamp:.95,star:.55,exp:.98},night:{land:"#8464e0",landK:.92,top:"#1f1670",mid:"#6236ba",low:"#ff80b8",sun:"#ffd2b4",sunI:2,sky:"#a48cff",gnd:"#ff7fc0",hemiI:.75,env:.36,fog:"#9058c8",lamp:1.3,star:1,exp:1},dawn:{land:"#ffd9c0",landK:.14,top:"#6c97ff",mid:"#ffb6d2",low:"#ffeeb8",sun:"#ffdca0",sunI:2.6,sky:"#ffd3e4",gnd:"#ffb39c",hemiI:.64,env:.42,fog:"#ffcdd8",lamp:.7,star:0,exp:.97}};function Ip(i,t){i.toneMapping=Va,i.toneMappingExposure=1,i.shadowMap.enabled=!0,i.shadowMap.type=Ys,i.outputColorSpace=Fn;let e={t:{value:new Ot},m:{value:new Ot},l:{value:new Ot},s:{value:0},time:{value:0},sd:{value:[-.45,.32]}},n=new sn(new Nr(180,32,24),new jn({side:xn,depthWrite:!1,fog:!1,uniforms:e,vertexShader:"varying vec3 d;void main(){d=normalize(position);vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_Position.z=gl_Position.w*.99999;}",fragmentShader:`varying vec3 d;uniform vec3 t,m,l;uniform float s,time;
      float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 n=normalize(d);float y=n.y;vec3 c=mix(l,m,smoothstep(-.02,.2,y));c=mix(c,t,smoothstep(.16,.62,y));
        c+=vec3(1.,.93,.75)*pow(max(0.,dot(n,normalize(vec3(-.5,.34,-.8)))),26.)*.35;
        if(s>.01){vec2 g=vec2(atan(n.x,-n.z)*26.,y*34.),i=floor(g);float k=h(i);vec2 o=fract(g)-.5-(vec2(h(i+7.),h(i+3.))-.5)*.6;float a=step(.72,k)*smoothstep(.13,.0,length(o))*(.6+.4*sin(time*2.+k*40.));c+=a*s*smoothstep(.12,.4,y)*vec3(1.,.95,.8);}
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }`}));n.frustumCulled=!1,n.renderOrder=-10,t.add(n);let s=new Ws,r=new sn(new Nr(10,32,16),new jn({side:xn,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;float b(vec3 n,vec3 c,float a,float e){return smoothstep(a,e,dot(n,normalize(c)));}
      void main(){vec3 n=normalize(d);vec3 c=mix(vec3(.95,.62,.68),vec3(.72,.86,1.),smoothstep(-.25,.35,n.y));c+=vec3(1.,.96,.88)*b(n,vec3(-.6,.9,.7),.9,.95)*7.;c+=vec3(1.,.9,.95)*b(n,vec3(.9,.5,.5),.94,.97)*3.;c+=vec3(.8,.9,1.)*b(n,vec3(0.,.3,-1.),.8,.95)*1.2;gl_FragColor=vec4(c,1.);}`}));s.add(r);let a=new Vr(i);t.environment=a.fromScene(s,.03).texture,a.dispose();let o=new Oa("#fff",2.5);o.position.set(-9,17,13),o.castShadow=!0;let l=o.shadow;l.mapSize.set(2048,2048),l.camera.left=-17,l.camera.right=13,l.camera.top=15,l.camera.bottom=-11,l.camera.near=1,l.camera.far=60,l.bias=-4e-4,l.normalBias=.035,l.radius=3.2;let c=new Na("#fff","#fff",1);t.add(o,o.target,c),t.fog=new fa("#fff",34,230);let h={},u=f=>new Ot(f),d={};for(let f in to){h[f]={};for(let x in to[f])h[f][x]=typeof to[f][x]=="string"?u(to[f][x]):to[f][x]}let m={sun:o,hemi:c,sky:n,u:e,from:"day",to:"day",k:1,apply(f,x,p){f=h[f],x=h[x];for(let g in f)d[g]=typeof f[g]=="number"?dt(f[g],x[g],p):(d[g]||new Ot).copy(f[g]).lerp(x[g],p);e.t.value.copy(d.top),e.m.value.copy(d.mid),e.l.value.copy(d.low),e.s.value=d.star,o.color.copy(d.sun),o.intensity=d.sunI,c.color.copy(d.sky),c.groundColor.copy(d.gnd),c.intensity=d.hemiI,t.environmentIntensity=d.env,t.fog.color.copy(d.fog),Ec.uLamp.value=d.lamp,ja.c.value.copy(d.land),ja.k.value=d.landK,i.toneMappingExposure=d.exp},go(f,x=4){m.to!==f&&(m.from=(m.k>=1,m.to),m.to=f,m.k=0,m.sp=1/x)},update(f){e.time.value+=f,m.k<1&&(m.k=Math.min(1,m.k+f*m.sp),m.apply(m.from,m.to,m.k*m.k*(3-2*m.k)))}};return m.apply("day","day",1),m}var eo="#3b1622",sv="#ff7d9b";function rv(i){return(t,e,n=0)=>{let r=i(t,e),a=-(i(t+.01,e)-i(t-.01,e))/(2*.01),o=-(i(t,e+.01)-i(t,e-.01))/(2*.01),l=Math.hypot(a,o,1);return{at:[t+a/l*n,e+o/l*n,r+n/l],rot:[-Math.asin(o/l),Math.atan2(a,1),0]}}}function Cn(i,t,{y:e,dx:n=.17,s=1,my:r=.13,cx:a=.3,cy:o=.09,big:l=1,lashes:c=!1}){let h=rv(t),u=new ct,d=new ct,m=new ct,f=new ct;for(let P of[-1,1]){let C=h(P*n,e,.004),y=C.rot,E=(M,R,D)=>[C.at[0]+M*Math.cos(y[1])+D*Math.sin(y[1]),C.at[1]+R-e,C.at[2]-M*Math.sin(y[1])+D*Math.cos(y[1])];if(u.add(nt(.062*s*l,.09*s*l,.032*s,18,12),(M,R)=>c?Xt(eo,"#c2566a",ht(-R/(.09*s)*1.15-.05)):Xt(eo,"#8a3b3a",ht(-R/(.09*s)*.9)),{at:E(0,0,0),rot:y,rough:.16}),u.add(nt(.024*s*l,.029*s*l,.012*s,10,8),"#ffffff",{at:E(.018*s,.036*s,.027*s),rot:y,glow:.9}),u.add(nt(.012*s*l,.013*s*l,.008*s,8,6),"#ffffff",{at:E(-.02*s,-.036*s,.027*s),rot:y,glow:.7}),c)for(let[M,R]of[[.55,.06],[1,.055]])u.add(Vt(D=>{let L=Math.PI/2-P*M,U=1+D*.55;return[Math.cos(L)*.068*s*U,Math.sin(L)*.098*s*U,.012]},3,D=>.011*s*(1-D*.8),6),eo,{at:E(0,0,0),rot:y});d.add(Vt(M=>[(M-.5)*.15*s,(1-(2*M-1)**2)*.07*s-.02*s,.012],10,.017*s,6),eo,{at:E(0,0,0),rot:y,rough:.3});let w=h(P*a,e-o*s,.002);i.add(nt(.072*s,.046*s,.012,16,8),sv,{at:w.at,rot:w.rot,rough:.9,glow:.16})}let x=h(0,e-r*s,.006);m.add(Vt(P=>{let C=(P-.5)*.15*s,y=-(1-(2*P-1)**2)*.045*s;return h(C,e-r*s+y,.008).at},12,.015*s,6),"#7a2438",{rough:.3});let p=(P,C,y,E)=>Xe(18,4,(w,M)=>{let R=w*rt,D=Math.cos(R),L=Math.sin(R),U=L>0?L*C*.16:L*C;return[D*P*M,U*M,y+(1-M*M)*E]},!0);f.add(p(.082*s,.115*s,.004,.012),"#8f1f3c",{at:[x.at[0],x.at[1]+.03*s,x.at[2]],rot:x.rot,rough:.5}),f.add(nt(.048*s,.036*s,.012,12,8),"#ff7f98",{at:[x.at[0],x.at[1]-.042*s,x.at[2]+.012],rot:x.rot,rough:.5});let g=u.mesh(Pe,!1,!1),v=d.mesh(Pe,!1,!1),S=m.mesh(Pe,!1,!1),b=f.mesh(Pe,!1,!1);return g.position.y=e,v.position.y=e,v.visible=!1,b.visible=!1,{eyes:g,happy:v,smile:S,open:b}}var Iu=(i,t,e,n,s,r,a=r,o=0)=>{for(let l of[-1,1])i.add(Xe(20,8,(c,h)=>{let u=c*rt,d=Math.sin(Math.min(1,h*1.08)*Math.PI*.86+.12)**.8;return[l*h*s,Math.sin(u)*s*.5*(.18+h*.82)*d,Math.cos(u)*s*.22*d]},!0),r,{at:[t,e,n],rot:[o,0,0],rough:.3});i.add(nt(s*.24,s*.26,s*.24,14,10),a,{at:[t,e,n+s*.06],rough:.22})},Pc=(i,t,e=.085,n=.24,s)=>{let r=new ct().add(Wr(e,n,12),i,{rough:.45}).add(nt(e*1.35,e*1.3,e*1.35,16,12),t||i,{at:[0,-n-e*.3,0],rough:.45});return s&&s(r),r.mesh()},av=(i,t=1)=>new ct().add(nt(.145*t,.1*t,.19*t,18,12),i,{at:[0,-.03,.05],rough:.4,ao:[-.12,.05,.75]}).mesh(Pe,!0,!1);function Xi(i){let t=new xe,e=new xe,n=i.face;t.add(e);let s=i.body.mesh();e.add(s,n.eyes,n.happy,n.smile,n.open);let r=new xe;i.top&&(r.add(i.top.mesh()),r.position.set(...i.topAt||[0,0,0]),e.add(r));let[a,o,l]=i.sh,c=Pc(i.ac,i.hc,i.ar,i.al,i.ax),h=Pc(i.ac,i.hc,i.ar,i.al,i.ax);c.position.set(-a,o,l),h.position.set(a,o,l),e.add(c,h);let u=[];if(i.fx)for(let d of[-1,1]){let m=av(i.fc,i.fr);m.position.set(d*i.fx,.13,.04),m.userData.x=d*i.fx,t.add(m),u.push(m)}return{root:t,sq:e,body:s,top:r,topY:i.topAt?i.topAt[1]:0,aL:c,aR:h,feet:u,...n,h:i.h,key:i.key,color:i.color,band:i.band,kind:i.kind,r:i.r||.62}}var Lu=(i,t,e,n,s,r=0)=>{let a=_n(s),o=[a()*rt,a()*rt],l=h=>(.5+.5*Math.sin(h*e+o[0]))*.75+(.5+.5*Math.sin(h*(e*2-3)+o[1]))*.25,c=i[i.length-2][1];return ue(i,t,1,(h,u,d,m)=>{let f=ht((u-.55)/.45),x=l(h)**1.6*n*f;return[d+x*r+Math.sin(f*Math.PI)*.012,m-x]})},ov=(i,t,e,n,s,r=60)=>Vt(a=>{let o=a*s*rt,l=e*(1-a)**.85;return[Math.sin(o)*l,i+t*a**.92,Math.cos(o)*l]},r,a=>dt(n,n*.22,a**1.1),10),wi={};wi.cake=()=>{let i=new ct,t="#ffd98c",e="#fff7ec";i.add(Te(1,.46,.84,.1),(r,a)=>Xt("#f5bd63",t,ht(a*3+.8)),{at:[0,.33,0],rough:.85}),i.add(Te(1.05,.13,.89,.06),e,{at:[0,.6,0],rough:.5});for(let[r,a,o]of[[-.34,.43,0],[0,.44,0],[.34,.43,0],[.51,.15,1.57],[.51,-.2,1.57],[-.51,.15,-1.57],[-.51,-.2,-1.57]])i.add(nt(.105,.075,.03,14,10),"#ff4d68",{at:[r,.6,a],rot:[0,o,0],rough:.25}),i.add(nt(.055,.034,.034,12,8),"#ffc2cb",{at:[r,.6,a],rot:[0,o,0],rough:.3});i.add(Te(1,.2,.84,.08),t,{at:[0,.74,0],rough:.85}),i.add(Te(1.1,.2,.94,.1),e,{at:[0,.92,0],rough:.45});let n=_n(5);for(let r=0;r<18;r++){let a=r/18*4,o=a|0,l=(a%1-.5)*.92,c=.08+n()*.14,h=.075+n()*.03,[u,d]=o===0?[l,.43]:o===1?[.51,-l*.8]:o===2?[-l,-.43]:[-.51,l*.8];i.add(Vt(m=>[0,-c*m,0],2,h,10),e,{at:[u,.88,d],rough:.45})}for(let r=0;r<10;r++){let a=r/10*rt;i.add(nt(.09,.075,.09,12,8),"#fffdf6",{at:[Math.sin(a)*.4,1.04,Math.cos(a)*.32],rough:.45})}let s=new ct;s.add(ue([[0,0],[.2,.01],[.19,.08],[.1,.14],[0,.16]],20,3,(r,a,o,l)=>[o*(1+.08*Math.sin(r*7+a*5)),l]),e,{rough:.45}),s.add(ue([[0,.06],[.11,.08],[.21,.22],[.225,.34],[.16,.44],[0,.47]],24,4),(r,a)=>Xt("#ff6b6b","#e81f3f",ht(1.6-a*3.4)),{rough:.22});for(let r=0;r<26;r++){let a=.14+r%5*.06,o=r*2.399,l=[.155,.2,.22,.222,.2][r%5];s.add(nt(.012,.02,.008,6,5),"#ffe08a",{at:[Math.sin(o)*l,a,Math.cos(o)*l],rot:[0,o,0]})}for(let r=0;r<6;r++)s.add(nt(.04,.015,.11,10,6),"#4fb558",{at:[Math.sin(r/6*rt)*.09,.465,Math.cos(r/6*rt)*.09],rot:[.35,r/6*rt,0],rough:.5});return s.add(Wr(.016,.08,6),"#4fb558",{at:[0,.55,0]}),Xi({key:"cake",band:"#ffbcd2",color:"#ffa9c4",kind:0,body:i,face:Cn(i,()=>.42,{y:.4,dx:.18,s:1.1,my:.13,cx:.32}),top:s,topAt:[0,1,0],sh:[.5,.42,.12],ac:"#ffcf80",hc:"#fff3df",fx:.23,fc:"#ef5670",h:1.5})};wi.pudding=()=>{let i=new ct,t=n=>.565-(n-.16)*.21;i.add(ue([[0,.1],[.5,.1],[.555,.13],[.565,.2],[t(.5),.5],[t(.86),.86],[.36,.93],[0,.95]],36,3),(n,s)=>Xt("#f7a92c","#ffe07a",ht((s-.1)*1.5)),{rough:.2,glow:.05}),i.add(Lu([[0,1],[.2,1],[.33,.985],[.405,.94],[.44,.87],[.46,.8],[.43,.77]],60,6,.2,11,.21),"#8c3d12",{rough:.12});let e=new ct;return e.add(ue([[0,0],[.19,0],[.21,.05],[.14,.11],[.13,.13],[.06,.18],[0,.2]],28,3,(n,s,r,a)=>[r*(1+.1*Math.sin(n*8+s*6)),a]),"#fff8ee",{rough:.45}),e.add(nt(.115,.11,.115,20,14),"#e81f3f",{at:[0,.26,0],rough:.12}),e.add(Vt(n=>[n*.07,.36+n*.14,0],6,.012,6),"#6fae4a"),Xi({key:"pudding",band:"#ffe14d",color:"#ffd93b",kind:1,body:i,face:Cn(i,(n,s)=>Math.sqrt(Math.max(.01,t(s)**2-n*n)),{y:.5,dx:.18,s:1.1,cx:.31}),top:e,topAt:[0,.99,0],sh:[.5,.52,.08],ac:"#ffc94d",fx:.22,fc:"#ef9a28",h:1.35})};wi.donut=()=>{let i=new ct,t=.72,e=.355,n=.245;i.add(ni(e,n,44,18),(o,l,c)=>Xt("#f0b566","#cf8238",ht(-c*2.2+.35)),{at:[0,t,0],rough:.75}),i.add(Xe(72,12,(o,l)=>{let c=o*rt,h=1.72+.22*Math.sin(c*7)+.12*Math.sin(c*11+1),u=Math.PI/2+dt(-h,h,l),d=n+.028*Math.sin(l*Math.PI)**.35;return[Math.cos(c)*(e+d*Math.cos(u)),Math.sin(c)*(e+d*Math.cos(u)),d*Math.sin(u)]},!0),"#ff86bb",{at:[0,t,0],rough:.2});let s=_n(9),r=["#fff07a","#7fdcff","#ffffff","#a4f07c","#c9a2ff"];for(let o=0;o<44;o++){let l=s()*rt,c=Math.PI/2+(s()-.5)*2.2,h=Math.cos(l)*(e+.27*Math.cos(c)),u=Math.sin(l)*(e+.27*Math.cos(c));u<.02&&Math.abs(h)<.47&&u>-.42||i.add(Vt(d=>[(d-.5)*.075,0,0],1,.018,6),r[o%5],{at:[h,t+u,.272*Math.sin(c)],rot:[Math.cos(c)*-Math.sin(l),Math.cos(c)*Math.cos(l),s()*3],rough:.3})}return Xi({key:"donut",band:"#ff72b8",color:"#ff5fb0",kind:2,body:i,face:Cn(i,(o,l)=>{let c=Math.hypot(o,l-t)-e;return Math.sqrt(Math.max(.004,.273**2-c*c))},{y:.64,dx:.235,s:1.12,my:.2,cx:.4,cy:.1}),sh:[.56,.66,.02],ac:"#dc9a4e",fx:.2,fc:"#b86a30",h:1.35})};wi.ice=()=>{let i=new ct,t=a=>dt(.23,.47,(a-.14)/.72);i.add(ue([[0,.1],[.19,.1],[.23,.14],[.47,.86]],28,3),(a,o)=>Xt("#d98d3c","#f5bb6b",ht(o*1.2)),{rough:.8});for(let a=0;a<9;a++)for(let o of[-1,1])i.add(Vt(l=>{let c=.15+l*.7,h=a/9*rt+o*l*1.3,u=t(c)+.004;return[Math.sin(h)*u,c,Math.cos(h)*u]},10,.014,4),"#c77a2e",{rough:.8});i.add(ue([[.4,.84],[.5,.86],[.53,.9],[.53,.97],[.5,1],[.4,1],[0,1]],28,2),"#f0b05c",{rough:.8});let e=new ct,n=(a,o)=>Xt("#8fe0c4","#f2fff2",ht(o*1.25));e.add(ue([[0,0],[.4,0],[.42,.1],[.3,.34],[.12,.56],[0,.62]],24,2),"#a9ecd3",{rough:.5}),e.add(ov(.1,.68,.32,.185,3.2,72),n,{rough:.4});let s=_n(4),r=["#6b3218","#ff6f91","#8a4424","#ffd23c"];for(let a=0;a<22;a++){let o=s()*.5,l=s()*rt,c=.5*(1-o*1.1)**.9;e.add(Vt(h=>[(h-.5)*.06,0,0],1,.016,6),r[a%4],{at:[Math.sin(l)*c,.12+o,Math.cos(l)*c],rot:[0,l,s()*3],rough:.3})}return Xi({key:"ice",band:"#63dfb6",color:"#6fe0bd",kind:3,body:i,face:Cn(i,(a,o)=>Math.sqrt(Math.max(.01,(t(o)+.02)**2-a*a)),{y:.64,dx:.15,s:1.02,cx:.27}),top:e,topAt:[0,1,0],sh:[.38,.62,.05],ac:"#eeb060",fx:.16,fc:"#c77a2e",h:1.85,r:.7})};wi.bear=()=>{let i=new ct,t="#f03a55",e="#ff8f9c",n={rough:.1,glow:.1};i.add(nt(.37,.36,.32,28,18),(r,a)=>Xt("#d11f42",t,ht(a*2+.8)),{at:[0,.44,0],...n}),i.add(nt(.24,.23,.08,20,12),e,{at:[0,.42,.27],...n}),i.add(nt(.47,.41,.39,32,20),t,{at:[0,.99,0],...n});for(let r of[-1,1])i.add(nt(.15,.15,.1,18,12),t,{at:[r*.33,1.32,-.02],...n}),i.add(nt(.09,.09,.05,14,10),e,{at:[r*.33,1.32,.06],...n});return i.add(nt(.17,.125,.1,20,12),"#ffc9cd",{at:[0,.88,.35],rough:.3}),i.add(nt(.055,.04,.035,14,10),eo,{at:[0,.945,.445],rough:.15}),Xi({key:"bear",band:"#ff3f5e",color:"#f0324f",kind:5,body:i,face:Cn(i,(r,a)=>{let o=Math.sqrt(Math.max(.01,1-(r/.47)**2-((a-.99)/.41)**2))*.39,l=1-(r/.17)**2-((a-.88)/.125)**2;return Math.max(o,l>0?.35+Math.sqrt(l)*.1:0)},{y:1.06,dx:.19,s:1.12,my:.175,cx:.32,cy:.11}),sh:[.32,.58,.04],ac:t,ar:.1,al:.18,fx:.2,fc:"#dd2a48",fr:1.12,h:1.45})};wi.candy=()=>{let i=new ct,t="#a67cf0";i.add(nt(.47,.47,.44,64,36),(e,n,s)=>{let r=Math.hypot(e,n)/.47,a=Math.atan2(n,e)+r*2.6,o=Math.sin(a*5);return s>0&&r<.72?t:Xt(t,"#fff4ff",ht(o*5+.5)*ht((r-.7)*12+(s<0?1:0)))},{at:[0,.62,0],rough:.14});for(let e of[-1,1]){let n=Xe(40,8,(r,a)=>{let o=(r-.5)*2,l=.1+a*.4;return[e*(.4+a*.36-Math.abs(o)*a*.05),o*(.09+a*.33),Math.sin(r*rt*4)*.075*a+0*l]}),s=(r,a,o)=>Xt(t,"#fff0ff",ht(o*9+.5));i.add(n,s,{at:[0,.62,0],rough:.3}),i.add(Wi(n),s,{at:[0,.62,0],rough:.3}),i.add(ni(.1,.035,16,8),"#ffd84d",{at:[e*.455,.62,0],rot:[0,Math.PI/2,0],rough:.25})}return Xi({key:"candy",band:"#9a6cf2",color:"#9a6cf2",kind:4,body:i,face:Cn(i,(e,n)=>Math.sqrt(Math.max(.01,1-(e/.47)**2-((n-.62)/.47)**2))*.44,{y:.66,dx:.17,s:1.12,cx:.3}),sh:[.36,.42,.16],ac:"#c3a4f7",ar:.08,al:.2,fx:.19,fc:"#7c50cf",h:1.2,r:.7})};wi.cotton=()=>{let i=new ct;i.add(Vt(s=>[0,s*.85,0],24,.062,12),(s,r)=>Math.sin(r*26+Math.atan2(s,.06)*1.2)>0?"#ff7fb0":"#fff6ea",{rough:.35}),i.add(nt(.11,.06,.11,16,10),"#ff7fb0",{at:[0,.05,0],rough:.35});let t=[[0,1.02,0,.4],[-.33,.9,0,.27],[.33,.9,0,.27],[0,.78,-.05,.3],[-.36,1.16,-.02,.25],[.36,1.16,-.02,.25],[-.18,1.36,-.03,.27],[.2,1.36,-.03,.26],[0,1.52,-.03,.2],[0,1.05,-.28,.34],[-.2,.78,.1,.2],[.2,.78,.1,.2]];for(let[s,r,a,o]of t)i.add(nt(o,o*.95,o,22,14),(l,c)=>Xt(Xt("#8ecbff","#d9a8ff",ht((l+s)*1.1+.5)),"#ffb1da",ht((c+r-.85)*1.5)),{at:[s,r,a],rough:.95,glow:.08});let e=[[-.4,1,1.1],[.36,1.3,1],[-.1,1.5,.8],[.4,.88,.8]];for(let[s,r,a]of e)i.add(Vt(o=>{let l=o*5;return[s+Math.cos(l)*.1*a*(1-o*.6),r+Math.sin(l)*.1*a*(1-o*.6),.26-Math.abs(s)*.25]},14,.02,6),"#ffffff",{rough:.9});let n=Xi({key:"cotton",band:"#5fc0ff",color:"#66c4ff",kind:2,body:i,face:Cn(i,(s,r)=>Math.sqrt(Math.max(.01,.4**2-s*s-(r-1.02)**2)),{y:1.06,dx:.16,s:1.12,cx:.28}),sh:[.42,.78,.12],ac:"#ffc6e4",ar:.075,al:.16,h:1.72});return n.pogo=!0,n};wi.cookie=()=>{let i=new ct,t="#c9803a",e={rough:.85},n=(o,l,c)=>Xt("#dd9a50","#b06a28",ht(-c*3+.3)),s={rough:.4};i.add(nt(.46,.43,.24,32,20),n,{at:[0,.98,0],...e}),i.add(nt(.34,.4,.22,28,18),n,{at:[0,.45,0],...e});let r=(o,l)=>Math.sqrt(Math.max(.002,1-(o/.46)**2-((l-.98)/.43)**2))*.24,a=(o,l)=>Math.sqrt(Math.max(.002,1-(o/.34)**2-((l-.45)/.4)**2))*.22;return i.add(Vt(o=>{let l=(o-.5)*.66,c=1.24-l*l*.55+Math.sin(o*rt*5)*.03;return[l,c,r(l,c)+.012]},50,.02,6),"#fffaf0",s),i.add(Vt(o=>{let l=(o-.5)*.5,c=.22+Math.sin(o*rt*4)*.025;return[l,c,a(l,c)+.012]},36,.018,6),"#fffaf0",s),i.add(nt(.05,.05,.03,14,8),"#5ccf7a",{at:[0,.42,.22],rough:.2}),i.add(nt(.05,.05,.03,14,8),"#ffd23c",{at:[0,.3,.2],rough:.2}),Iu(i,0,.6,.22,.2,"#ff4f7f","#ff9ab8"),Xi({key:"cookie",band:"#ff8636",color:"#f08a2c",kind:6,body:i,face:Cn(i,r,{y:1.02,dx:.17,s:1.12,cx:.3}),sh:[.29,.66,.02],ac:t,ar:.1,al:.2,ax:o=>o.add(ni(.1,.02,18,6),"#fffaf0",{at:[0,-.17,0],rot:[Math.PI/2,0,0],rough:.4}),fx:.17,fc:"#b06a28",fr:1.05,h:1.45})};wi.hotcake=()=>{let i=new ct;[[.13,0,0],[.4,.03,.01],[.67,-.02,-.01]].forEach(([e,n,s])=>i.add(ue([[0,0],[.48,0],[.56,.05],[.575,.12],[.56,.2],[.48,.25],[0,.255]],40,3),(r,a,o,l,c)=>Xt("#ffdf9c","#cf7c30",ht((Math.abs(c)-.45)*2.4)),{at:[n,e-.02,s],rough:.75})),i.add(Lu([[0,.945],[.2,.945],[.42,.94],[.52,.91],[.59,.84],[.605,.74],[.575,.71]],64,5,.2,8,0),"#b4560f",{rough:.08});let t=new ct;return t.add(Te(.32,.15,.32,.045),"#ffe97a",{at:[0,.08,0],rot:[0,.5,0],rough:.25,glow:.06}),t.add(nt(.24,.03,.22,20,8),"#ffeb9c",{at:[0,.01,0],rough:.15}),Xi({key:"hotcake",band:"#ffb42e",color:"#ffb03a",kind:1,body:i,face:Cn(i,(e,n)=>Math.sqrt(.595**2-e*e),{y:.5,dx:.19,s:1.12,cx:.34}),top:t,topAt:[0,.94,0],sh:[.54,.46,.1],ac:"#f0b45f",fx:.24,fc:"#c56f28",h:1.2})};wi.choco=()=>{let i=new ct,t="#6b3218",e="#8a4424";i.add(Te(.88,1.16,.32,.05),t,{at:[0,.69,0],rough:.25});for(let s=0;s<3;s++)for(let r of[-1,1])i.add(Te(.24,.28,.07,.03),e,{at:[(s-1)*.275,1.07,r*.165],rough:.2});i.add(Te(.95,.74,.4,.05),(s,r)=>r>.24?"#ffd84d":r>.18?"#fff6e6":"#ff6fa3",{at:[0,.47,0],rough:.35}),i.add(Te(.955,.5,.405,.05),"#ff6fa3",{at:[0,.35,0],rough:.35});for(let s=0;s<9;s++)for(let r of[-1,1])i.add(ue([[0,.12],[.055,0],[0,-.02]],4),"#ffe9a3",{at:[(s-4)*.104,.83,r*.17],rot:[0,Math.PI/4,0],scale:[1,1,.5],rough:.25});let n=new ct;return n.add(Te(.24,.2,.24,.04),e,{at:[0,.1,0],rough:.2}),n.add(cn(.15,.3),"#ff6fa3",{at:[0,.1,.12],rough:.3}),Xi({key:"choco",band:"#d94fb4",color:"#9b5633",kind:0,body:i,face:Cn(i,()=>.2,{y:.46,dx:.17,s:1.12,cx:.31}),top:n,topAt:[0,1.26,0],sh:[.46,.5,.05],ac:"#ff9cc0",fx:.2,fc:"#6b3218",h:1.5})};var Du=["cake","pudding","bear","ice","donut","cotton","candy","cookie","hotcake","choco"],Lp=i=>wi[i]();function Dp(){let i=new xe,t=new xe;i.add(t);let e="#ffdcc4",n="#8a3f2c",s="#b45f3f",r="#ffc62e",a="#fff6ee",o=Cc();o.color.set("#ff7fb3");let l=new ct;l.add(ue([[.17,1.04],[.2,.98],[.34,.84],[.5,.6],[.64,.36],[.7,.22],[.67,.19],[.5,.2]],96,3,(R,D,L,U)=>[L*(1+.045*Math.sin(R*20)*ht(D*1.4)),U]),(R,D,L)=>Xt("#ffc9dc","#ffffff",ht(D*1.1)),{rough:.5,ao:[.15,.5,.82]}),l.add(ue([[.13,.98],[.19,1.02],[.2,1.12],[.21,1.2],[.13,1.25],[0,1.26]],28,3),"#ffffff",{rough:.5});let c=new ct;c.add(Lu([[.1,1.03],[.24,.98],[.36,.85],[.47,.7],[.54,.6],[.57,.55],[.53,.52]],72,8,.13,3,.35),a,{rough:.4});let h=_n(21),u=["#ffd23c","#7fdcff","#a4e07c","#c9a2ff","#ff6f91"];for(let R=0;R<30;R++){let D=h(),L=dt(.9,.6,D),U=dt(.33,.555,D),k=R*2.399;c.add(nt(.026,.026,.02,8,6),u[R%5],{at:[Math.sin(k)*U,L,Math.cos(k)*U],rough:.2})}c.add(ni(.185,.035,28,8),r,{at:[0,1.02,0],rot:[Math.PI/2,0,0],rough:.25}),Iu(c,0,1.04,.22,.17,"#fff3f7",r),c.add(Wr(.07,.1,12),e,{at:[0,1.32,0],rough:.6});for(let R of[-1,1])l.add(nt(.125,.115,.12,18,12),"#ffffff",{at:[R*.225,1.14,0],rough:.5});let d=c.mesh(),m=l.mesh(o);t.add(d,m);let f=new xe;f.position.set(0,1.3,0),t.add(f);let x=new ct,p=.38;x.add(nt(.44,.415,.405,36,24),(R,D)=>Xt("#ffcfae",e,ht(D*3+1)),{at:[0,p,0],rough:.6,glow:.13});let g=(R,D,L)=>Xt(n,s,ht(1-Math.abs(D-.2)*7)*ht(L*2+.9));x.add(nt(.495,.485,.465,40,26),g,{at:[0,p+.055,-.115],rough:.32});let v=(R,D,L,U,k,q=.03)=>{let V=(J,X)=>Math.sqrt(Math.max(.01,1-(J/.47)**2-((X-p)/.46)**2))*.43;x.add(Vt(J=>{let X=dt(R,L,J**.85),tt=dt(D,U,J)+Math.sin(J*Math.PI)*.045;return[X,tt,V(X,tt)+q*(1-J*.7)-.02]},14,J=>k*(J<.55?.62+.38*Math.sin(J/.55*Math.PI/2):Math.cos((J-.55)/.45*1.32)**.75),12),(J,X)=>Xt(n,s,ht(1-Math.abs(X-p-.27)*9)),{rough:.3})};v(.1,.8,-.37,.42,.1,0),v(.12,.8,.39,.43,.1,0),v(.08,.8,-.24,.53,.12),v(.13,.8,.27,.54,.115),v(.09,.8,-.09,.575,.12,.045),v(.12,.8,.1,.59,.105,.035);for(let R of[-1,1])x.add(nt(.07,.08,.05,14,10),e,{at:[R*.435,p-.03,.02],rough:.6}),x.add(nt(.036,.036,.036,12,8),"#ff5f8f",{at:[R*.455,p-.125,.05],rough:.15});x.add(nt(.02,.016,.014,10,8),"#ffc4a4",{at:[0,p-.04,.405],rough:.6});let S=Cn(x,(R,D)=>Math.sqrt(Math.max(.01,1-(R/.44)**2-((D-p)/.415)**2))*.405,{y:p+0,dx:.165,s:1.12,big:1.12,my:.145,cx:.275,cy:.1,lashes:!0});for(let R of[-1,1])x.add(Vt(D=>{let L=R*dt(.1,.22,D),U=p+.155+Math.sin(D*Math.PI)*.018;return[L,U,Math.sqrt(Math.max(.01,1-(L/.44)**2-((U-p)/.415)**2))*.405+.006]},6,.009,5),"#7a3a28");x.add(ue([[.2,0],[.215,0],[.225,.09],[.21,.09],[.2,0]],32),r,{at:[0,p+.47,-.04],rough:.22,glow:.08});for(let R=0;R<7;R++){let D=R/7*rt,L=Math.sin(D)*.215,U=Math.cos(D)*.215-.04;x.add(ue([[0,.17],[.03,.1],[.062,0],[0,0]],10),r,{at:[L,p+.54,U],scale:[1,1,.5],rot:[0,D,0],rough:.22,glow:.08}),x.add(nt(.028,.028,.028,10,8),R%2?"#7fdcff":"#ff5f8f",{at:[L*1.02,p+.725,U*1],rough:.12})}x.add(nt(.045,.05,.03,14,10),"#ff3d74",{at:[0,p+.53,.185],rough:.1,glow:.1});let b=x.mesh();f.add(b,S.eyes,S.happy,S.smile,S.open);let P=[-1,1].map(R=>{let D=new ct;D.add(lv(.13,.78,.12,3.6),(U,k)=>Xt(n,s,ht(.5+.5*Math.sin(k*24))*.7),{rough:.3}),D.add(nt(.13,.12,.13,16,10),n,{at:[0,-.02,0],rough:.32}),Iu(D,R*.06,.08,.2,.22,"#ff6fa3",r);let L=D.mesh();return L.position.set(R*.5,p+.12,-.1),L.rotation.z=R*.22,L.userData.g=R,f.add(L),L}),C=Pc(e,e,.062,.28),y=Pc(e,e,.062,.28);C.position.set(-.27,1.12,.02),y.position.set(.27,1.12,.02),t.add(C,y);let E=new ct;E.add(Vt(R=>[0,R*.98-.14,0],20,.03,8),(R,D)=>Math.sin(D*34)>0?"#ff8fb8":"#fffaf2",{rough:.3}),E.add(ii(.31,.28),r,{at:[0,1.06,0],rough:.2,glow:.45});for(let R of[-1,1])E.add(Vt(D=>[R*(D*.2+Math.sin(D*7)*.03),.82-D*.34,.02],8,.02,5),"#ff6fa3");let w=E.mesh();w.position.set(0,-.34,.04),y.add(w);let M=[-1,1].map(R=>{let D=new ct().add(nt(.095,.075,.15,16,10),"#ff5f8f",{at:[0,-.02,.04],rough:.2}).add(Wr(.05,.16,10),"#fff3ea",{at:[0,.2,0]}).mesh(Pe,!0,!1);return D.position.set(R*.15,.1,0),D.userData.x=R*.15,i.add(D),D});return{root:i,sq:t,body:d,dress:m,dressMat:o,head:f,tails:P,aL:C,aR:y,wand:w,feet:M,...S,h:2.25,r:.85,key:"princess"}}var lv=(i,t,e,n)=>Vt(s=>{let r=s*n*rt,a=i*(1-s*.75);return[Math.sin(r)*a*.62,-.06-t*s,Math.cos(r)*a*.62]},64,s=>e*(1-s*.7)*Math.min(1,.75+s*4),10);function Np(){let i=new xe,t=new xe;i.add(t);let e="#fff1f4",n=["#ff9ccb","#c3a0ff","#8fd6ff","#ffe08a"],s=new ct;s.add(nt(.34,.33,.52,30,20),(x,p)=>Xt("#ffc9dc",e,ht(p*2.4+.75)),{at:[0,.74,0],rough:.5}),s.add(Vt(x=>[0,.85+x*.42,.32+x*.2],8,x=>.21-x*.04,16),e,{rough:.5}),s.add(ni(.205,.038,30,10),"#ff5f8f",{at:[0,1.06,.42],rot:[-1.12,0,0],rough:.3}),s.add(nt(.065,.065,.065,14,10),"#ffc62e",{at:[0,.93,.63],rough:.18});for(let x of[-1,1])s.add(cn(.16,.2),"#ff8fb8",{at:[x*.3,.78,-.24],rot:[0,x*1.35,0],rough:.3});let r=s.mesh();t.add(r);let a=new xe;a.position.set(0,1.3,.54),t.add(a);let o=new ct;o.add(nt(.31,.3,.31,30,20),e,{at:[0,.08,0],rough:.5}),o.add(nt(.2,.165,.19,24,16),"#ffc3d6",{at:[0,-.04,.24],rough:.5});for(let x of[-1,1])o.add(nt(.02,.026,.014,8,6),"#d9698f",{at:[x*.07,0,.42]}),o.add(nt(.075,.14,.05,14,10),e,{at:[x*.18,.39,-.05],rot:[0,0,-x*.3],rough:.5}),o.add(nt(.045,.09,.03,12,8),"#ff9cc4",{at:[x*.18,.39,-.015],rot:[0,0,-x*.3],rough:.5});o.add(ue([[0,.42],[.035,.3],[.075,.02],[0,0]],24,6,(x,p,g,v)=>[g*(1+.16*Math.sin(x+v*42)),v]),(x,p)=>Xt("#ff9ccb","#ffd84d",ht(p*2.6)),{at:[0,.34,.12],rot:[.35,0,0],rough:.2,glow:.15}),[[0,.42,-.05,.13],[-.06,.34,.16,.1],[.09,.36,.12,.1],[0,.36,-.2,.15],[.03,.2,-.31,.16],[-.02,.02,-.34,.16],[.02,-.17,-.33,.15],[0,-.34,-.32,.13]].forEach(([x,p,g,v],S)=>o.add(nt(v,v,v,16,12),n[S%4],{at:[x,p,g],rough:.9,glow:.06}));let l=(x,p)=>Math.sqrt(Math.max(.01,1-(x/.31)**2-((p-.08)/.3)**2))*.31,c=Cn(o,l,{y:.13,dx:.175,s:.95,big:1.15,my:.5,cx:.24,cy:.13,lashes:!0}),h=o.mesh();a.add(h,c.eyes,c.happy),c.smile.visible=!1;let u=new ct().add(Vt(x=>[(x-.5)*.11,-.115-(1-(2*x-1)**2)*.025,.405-Math.abs(x-.5)*.06],8,.011,6),"#b34a6c").mesh(Pe,!1,!1);a.add(u);let d=new ct;[[0,0,0,.11],[0,-.02,-.13,.13],[0,-.13,-.22,.14],[0,-.28,-.24,.13],[0,-.42,-.2,.1]].forEach(([x,p,g,v],S)=>d.add(nt(v,v,v,16,12),n[S%4],{at:[x,p,g],rough:.9,glow:.06}));let m=d.mesh();m.position.set(0,.95,-.46),t.add(m);let f=[[-1,1],[1,1],[-1,-1],[1,-1]].map(([x,p])=>{let g=new ct().add(Wr(.095,.36,12),e,{rough:.5}).add(ue([[0,-.5],[.115,-.5],[.12,-.44],[.1,-.35],[0,-.35]],16,2),"#ff8fb8",{rough:.3}).mesh();return g.position.set(x*.19,.5,p*.29),t.add(g),g});return{root:i,sq:t,body:r,head:a,tail:m,legs:f,eyes:c.eyes,happy:c.happy,smile:u,open:c.open,aL:null,aR:null,feet:[],h:1.9,r:.8,key:"pony"}}var Up={パ:[100,"M75.2 -48.1Q77.4 -48.8 79.5 -47.7Q81.6 -46.6 82.4 -44.3Q88.3 -26.1 93.4 -4.6Q93.9 -2.4 92.7 -0.5Q91.4 1.5 89.1 2L82.9 3.3Q80.6 3.8 78.6 2.5Q76.6 1.2 76.1 -1.1Q71.7 -20.4 66.1 -39.5Q65.4 -41.7 66.5 -43.8Q67.6 -45.8 69.9 -46.5ZM8.7 -0.6Q6.6 -1.6 5.9 -3.8Q5.1 -5.9 6.2 -7.9Q19.9 -34.5 22.9 -65.9Q23.1 -68.2 24.9 -69.8Q26.7 -71.3 29 -71.2L34.7 -70.9Q37 -70.7 38.5 -69Q40.1 -67.3 40 -65Q37.3 -30.2 22 -0.7Q20.9 1.4 18.6 2.2Q16.3 2.9 14.1 1.9ZM78.3 -72.6Q76.4 -74.5 73.7 -74.5Q71 -74.5 69.1 -72.6Q67.2 -70.7 67.2 -68Q67.2 -65.3 69.1 -63.4Q71 -61.5 73.7 -61.5Q76.4 -61.5 78.3 -63.4Q80.2 -65.3 80.2 -68Q80.2 -70.7 78.3 -72.6ZM84.3 -57.4Q79.9 -53 73.7 -53Q67.5 -53 63.1 -57.4Q58.7 -61.8 58.7 -68Q58.7 -74.2 63.1 -78.6Q67.5 -83 73.7 -83Q79.9 -83 84.3 -78.6Q88.7 -74.2 88.7 -68Q88.7 -61.8 84.3 -57.4Z"],し:[100,"M48.2 5.8Q36.3 5.8 29.8 2.3Q23.2 -1.2 20.2 -9.7Q17.2 -18.1 17.2 -33.5Q17.2 -53.8 18.2 -72.2Q18.4 -74.6 20.1 -76.2Q21.8 -77.8 24.2 -77.7L29.5 -77.6Q31.8 -77.5 33.4 -75.8Q34.9 -74.1 34.8 -71.8Q33.7 -52.2 33.7 -33.5Q33.7 -19 36.9 -14.2Q40 -9.5 48.2 -9.5Q56.1 -9.5 62.6 -14.8Q69.1 -20.1 74.6 -31.9Q75.6 -34.1 77.8 -35Q79.9 -35.9 82.1 -35.1L86 -33.6Q88.3 -32.8 89.2 -30.7Q90.2 -28.5 89.2 -26.3Q75.4 5.8 48.2 5.8Z"],ー:[100,"M14 -27.9Q11.7 -27.9 10 -29.6Q8.3 -31.3 8.3 -33.6V-38.4Q8.3 -40.7 10 -42.4Q11.7 -44.1 14 -44.1H86Q88.3 -44.1 90 -42.4Q91.7 -40.7 91.7 -38.4V-33.6Q91.7 -31.3 90 -29.6Q88.3 -27.9 86 -27.9Z"],お:[100,"M33.2 -28.9Q22 -25.1 22 -17.7Q22 -14.6 24.6 -12Q27.1 -9.4 30 -9.4Q32.4 -9.4 33.2 -10.3Q34 -11.2 34 -14.2V-28.3Q34 -29.1 33.2 -28.9ZM31.7 4.5Q21.2 4.5 14 -1.9Q6.7 -8.2 6.7 -17.7Q6.7 -26.4 13.6 -33.4Q20.5 -40.4 33.2 -43.7Q34 -43.9 34 -44.8V-55.5Q34 -56.3 33.1 -56.3H17Q14.7 -56.3 13 -58Q11.3 -59.7 11.3 -62V-63.5Q11.3 -65.8 13 -67.5Q14.7 -69.2 17 -69.2H33.1Q34 -69.2 34 -70V-75.2Q34 -77.5 35.7 -79.2Q37.4 -80.8 39.7 -80.8H43.7Q46 -80.8 47.7 -79.2Q49.3 -77.5 49.3 -75.2V-70Q49.3 -69.2 50.2 -69.2H64.2Q66.5 -69.2 68.2 -67.5Q69.8 -65.8 69.8 -63.5V-62Q69.8 -59.7 68.2 -58Q66.5 -56.3 64.2 -56.3H50.2Q49.3 -56.3 49.3 -55.5V-46.9Q49.3 -46.1 50.2 -46.1Q50.8 -46.1 52 -46.2Q53.2 -46.2 53.8 -46.2Q68.5 -46.2 77.7 -39.1Q86.8 -32 86.8 -21.8Q86.8 -0.2 63.5 4.8Q61.2 5.3 59.2 4Q57.3 2.6 56.7 0.2L56 -2.5Q55.5 -4.7 56.7 -6.6Q57.9 -8.5 60.1 -9.1Q71.1 -11.9 71.1 -21Q71.1 -25.4 66.3 -28.6Q61.5 -31.7 53.8 -31.7Q53.1 -31.7 51.9 -31.7Q50.7 -31.6 50.1 -31.6Q49.3 -31.6 49.3 -30.7V-13.2Q49.3 -3 45.5 0.8Q41.7 4.5 31.7 4.5ZM86.2 -68.4Q92.6 -58.8 95.2 -54.5Q96.4 -52.5 95.8 -50.2Q95.2 -47.9 93.2 -46.8L91.9 -46.1Q89.8 -45 87.6 -45.6Q85.3 -46.2 84.1 -48.2Q80.2 -54.5 75.6 -61.5Q74.3 -63.4 74.8 -65.7Q75.2 -68 77.1 -69.3L78.3 -70Q80.2 -71.3 82.6 -70.8Q84.9 -70.3 86.2 -68.4Z"],の:[100,"M42.7 -59.3Q32.5 -56.6 26.8 -49Q21 -41.5 21 -30.8Q21 -24.1 23.6 -18.7Q26.3 -13.2 28.5 -13.2Q29.6 -13.2 30.9 -14.6Q32.2 -15.9 33.8 -19.2Q35.4 -22.6 37 -27.7Q38.6 -32.7 40.3 -40.7Q42 -48.7 43.4 -58.7Q43.5 -59 43.2 -59.2Q43 -59.4 42.7 -59.3ZM28.5 2.2Q20 2.2 12.8 -7.4Q5.7 -17 5.7 -30.8Q5.7 -50.5 19 -62.9Q32.3 -75.2 54 -75.2Q71.5 -75.2 82.9 -64.2Q94.3 -53.1 94.3 -36Q94.3 -20 86.9 -9.7Q79.5 0.6 66.7 3.5Q64.3 4 62.2 2.6Q60.2 1.2 59.7 -1.2L58.9 -4.6Q58.4 -6.8 59.7 -8.8Q61 -10.7 63.2 -11.4Q79 -16.5 79 -36Q79 -45.1 73.9 -51.5Q68.8 -58 60.4 -60Q59.7 -60.1 59.5 -59.2Q56.9 -40.8 53.7 -28.5Q50.4 -16.1 46.4 -9.6Q42.4 -3 38.2 -0.4Q34 2.2 28.5 2.2Z"],ド:[100,"M57.4 -72.4Q59.5 -73.5 61.8 -72.8Q64.1 -72.1 65.2 -70Q67.1 -66.7 69.2 -62.4Q70.3 -60.3 69.5 -58.1Q68.8 -55.9 66.7 -54.9L65.7 -54.4Q63.6 -53.3 61.4 -54.1Q59.1 -54.8 58 -56.9Q57.4 -58.2 56 -60.7Q54.6 -63.2 54 -64.4Q52.9 -66.4 53.6 -68.7Q54.2 -70.9 56.3 -71.9ZM82.7 -74Q85.5 -68.8 86.9 -66.1Q88 -64 87.2 -61.8Q86.5 -59.6 84.4 -58.6L83.1 -57.9Q81 -56.9 78.8 -57.7Q76.5 -58.4 75.4 -60.5L71.2 -68.3Q70.1 -70.3 70.8 -72.5Q71.5 -74.7 73.6 -75.8L74.9 -76.4Q77 -77.5 79.3 -76.8Q81.6 -76.1 82.7 -74ZM25 6.7Q22.7 6.7 21 5Q19.3 3.3 19.3 1V-71Q19.3 -73.3 21 -75Q22.7 -76.7 25 -76.7H30.7Q33 -76.7 34.7 -75Q36.3 -73.3 36.3 -71V-50Q36.3 -49.1 37.2 -48.9Q60.7 -43.1 84.7 -34.7Q86.9 -34 88 -31.9Q89.1 -29.7 88.3 -27.4L86.7 -22.9Q85.9 -20.7 83.9 -19.7Q81.9 -18.7 79.7 -19.4Q59.2 -26.7 37.1 -32.4Q36.3 -32.6 36.3 -31.7V1Q36.3 3.3 34.7 5Q33 6.7 30.7 6.7Z"],く:[100,"M31.9 -17.6Q19.6 -26.2 16.8 -29.3Q14 -32.4 14 -38Q14 -43.9 17 -47.1Q19.9 -50.3 32 -58Q47.9 -68.1 61.7 -78.1Q63.7 -79.5 66.1 -79.2Q68.4 -78.9 69.8 -77L72.6 -73.4Q74 -71.5 73.6 -69.2Q73.2 -67 71.3 -65.6Q56 -54.7 42.1 -46Q36.2 -42.3 34.5 -40.9Q32.7 -39.4 32.7 -38Q32.7 -36.7 34.2 -35.3Q35.7 -33.9 41.4 -30.1Q58.5 -18.4 74.6 -5.8Q76.4 -4.4 76.6 -2.1Q76.7 0.2 75.2 1.9L72.3 5.2Q70.7 7 68.3 7.2Q66 7.5 64.1 6Q49.7 -5.1 31.9 -17.6Z"],か:[100,"M12.1 -49.3Q9.8 -49.3 8.2 -51Q6.5 -52.7 6.5 -55V-57.3Q6.5 -59.6 8.2 -61.3Q9.8 -63 12.1 -63H22.7Q23.5 -63 23.7 -63.9Q24 -65.2 26.1 -76.9Q26.5 -79.3 28.4 -80.8Q30.3 -82.3 32.7 -82.1L35.6 -81.9Q37.9 -81.7 39.4 -79.9Q40.9 -78.1 40.5 -75.9Q39.9 -71.8 38.5 -63.8Q38.3 -63 39.2 -63H44Q51 -63 54.2 -63Q57.3 -62.9 60.8 -61.6Q64.2 -60.2 65.1 -59.1Q66 -57.9 67.1 -53.4Q68.1 -48.9 68.1 -45Q68.1 -41 68.1 -31.8Q68.1 5.3 50 5.3Q43.8 5.3 33.9 2.7Q31.6 2.1 30.5 0Q29.3 -2.1 29.9 -4.5L30.6 -7.3Q31.2 -9.5 33.2 -10.6Q35.2 -11.7 37.5 -11.1Q44.3 -9.3 46.6 -9.3Q47.4 -9.3 48.2 -10.1Q48.9 -10.8 49.6 -12.7Q50.3 -14.5 50.8 -17.2Q51.3 -20 51.7 -24.4Q52 -28.8 52 -34.3Q52 -45.5 51 -47.4Q50.1 -49.3 44.6 -49.3H36.4Q35.5 -49.3 35.3 -48.5Q29.4 -23 20.5 0.9Q19.7 3.1 17.6 4.2Q15.4 5.2 13.1 4.4L10.4 3.6Q8.2 2.9 7.2 0.8Q6.2 -1.4 7 -3.6Q15.2 -26.5 20.4 -48.6Q20.6 -49.3 19.7 -49.3ZM82.4 -21.4Q77 -41.5 70.1 -60.5Q69.4 -62.6 70.5 -64.6Q71.5 -66.6 73.7 -67.2L77.5 -68.3Q79.8 -68.9 82 -67.8Q84.1 -66.7 84.9 -64.4Q91.8 -44.9 97.2 -25Q97.8 -22.8 96.6 -20.8Q95.4 -18.7 93.1 -18.2L89.3 -17.3Q87 -16.8 85 -18Q83 -19.2 82.4 -21.4Z"],に:[100,"M82.4 -70.6Q84.7 -70.6 86.4 -68.9Q88.1 -67.2 88.1 -64.9V-62.2Q88.1 -59.9 86.4 -58.2Q84.7 -56.5 82.4 -56.5H50.5Q48.2 -56.5 46.5 -58.2Q44.8 -59.9 44.8 -62.2V-64.9Q44.8 -67.2 46.5 -68.9Q48.2 -70.6 50.5 -70.6ZM21.1 5.1Q18.7 5.4 16.7 4Q14.7 2.6 14.2 0.2Q10.5 -16.8 10.5 -36Q10.5 -55.2 14.2 -72.2Q14.7 -74.6 16.7 -76Q18.7 -77.4 21.1 -77.1L25.8 -76.6Q28 -76.4 29.3 -74.6Q30.6 -72.7 30.1 -70.4Q26.7 -54.4 26.7 -36Q26.7 -17.6 30.1 -1.6Q30.6 0.7 29.3 2.6Q28 4.4 25.8 4.6ZM66.8 1.9Q52.4 1.9 44.3 -3.7Q36.2 -9.3 36.2 -18.8Q36.2 -22.4 38.5 -27.2Q40.8 -32.1 44.8 -36.8Q46.3 -38.6 48.8 -38.7Q51.2 -38.8 53.1 -37.3L55.4 -35.6Q57.2 -34.2 57.4 -31.9Q57.5 -29.6 56.1 -27.8Q52 -22.6 52 -19.8Q52 -16.1 55.5 -14.4Q59 -12.6 66.8 -12.6Q74.4 -12.6 83.2 -14.1Q85.5 -14.5 87.4 -13.2Q89.3 -11.9 89.7 -9.6L90.1 -6.7Q90.5 -4.3 89.2 -2.3Q87.8 -0.3 85.5 0.1Q76.4 1.9 66.8 1.9Z"],レ:[100,"M21.9 4.5Q19.5 4.6 17.9 2.9Q16.2 1.2 16.2 -1.2V-70.7Q16.2 -73 17.9 -74.7Q19.5 -76.3 21.8 -76.3H27.9Q30.2 -76.3 31.9 -74.7Q33.6 -73 33.6 -70.7V-12.5Q33.6 -12.2 33.9 -11.9Q34.1 -11.6 34.4 -11.7Q50.4 -13.8 60.2 -21.6Q69.9 -29.4 76.3 -45Q77.2 -47.2 79.2 -48.1Q81.3 -48.9 83.5 -48.1L87.9 -46.4Q90.1 -45.5 91.1 -43.4Q92 -41.2 91.1 -39Q81.6 -16.1 65.4 -6.1Q49.2 4 21.9 4.5Z"]};var Pn=["#ff4d6d","#ffcf2e","#4fc3f5","#7ed957","#a97bf5","#ff5fa2","#ff9b3d"],Is=["#ff9fbb","#ffec6e","#9be0ff","#b4ea9c","#cdb0ff","#ff86b4","#ff9c74"],Nu=["#f23d63","#ffb81f","#2f9fe0","#54b948","#8450e0","#e83e8c","#f57c1f"],Wn="#fff7ec",Ps="#ffc62e";function Fp(){let i=[],t;t=new ct,t.add(ue([[0,-.19],[.07,-.15],[.15,0],[.16,.07],[.1,.14],[0,.15]],14,2),(e,n)=>Xt("#f0203f","#ff7a7a",ht(n*3+.3)),{rough:.2});for(let e=0;e<5;e++)t.add(nt(.03,.012,.07,6,4),"#58bd5c",{at:[Math.sin(e*1.257)*.055,.15,Math.cos(e*1.257)*.055],rot:[.4,e*1.257,0]});for(let e=0;e<9;e++)t.add(nt(.01,.016,.008,5,4),"#ffe08a",{at:[Math.sin(e*2.4)*(.12+e%3*.018),-.05+e%3*.05,Math.cos(e*2.4)*(.12+e%3*.018)]});i.push(t),t=new ct,t.add(ii(.21,.55,.58),Pn[1],{rough:.25,glow:.1}),i.push(t),t=new ct,t.add(nt(.165,.165,.165,20,14),(e,n,s)=>{let r=Math.atan2(n,e)+Math.hypot(e,n)*9;return Xt("#3fb8f0","#ffffff",ht(Math.sin(r*3)*3))},{rough:.12}),i.push(t),t=new ct;for(let e of[-1,1]){t.add(ue(e>0?[[.17,.035],[.185,.06],[.165,.1],[.09,.15],[0,.165]]:[[0,-.165],[.09,-.15],[.165,-.1],[.185,-.06],[.17,-.035]],20,3),(n,s)=>Xt("#6fd05a","#c6f59c",ht(s*3+.45)),{rough:.45,glow:.08});for(let n=0;n<14;n++)t.add(nt(.03,.024,.03,6,4),"#a5e886",{at:[Math.sin(n/14*rt)*.17,e*.042,Math.cos(n/14*rt)*.17],rough:.6})}t.add(ue([[0,-.035],[.155,-.035],[.165,0],[.155,.035],[0,.035]],18,2),"#fff6e6",{rough:.5}),i.push(t),t=new ct,t.add(nt(.14,.13,.13,18,12),Pn[4],{rough:.14});for(let e of[-1,1]){let n=Xe(16,2,(s,r)=>{let a=(s-.5)*2;return[e*(.11+r*.15),a*(.03+r*.12),Math.sin(s*rt*2.5)*.03*r]});t.add(n,"#e4d2ff",{rough:.3}).add(Wi(n),"#d2b8ff",{rough:.3})}return i.push(t),t=new ct,t.add(cn(.33,.3),Pn[5],{rough:.15,glow:.06}),i.push(t),t=new ct,t.add(nt(.185,.185,.06,28,16),(e,n)=>Xt("#ff8a1f","#fff1d8",ht(Math.sin(Math.atan2(n,e)*2+Math.hypot(e,n)*34)*3)),{rough:.16}),t.add(Vt(e=>[0,-.17-e*.24,0],1,.02,7),"#fffaf2",{rough:.4}),i.push(t),i.map(e=>e.build())}var Op=[0,1].map(i=>()=>{let t=new ct,e="#ffffff",n={rough:.2,glow:.25},s=r=>{t.add(nt(.15,.11,.09,14,10),e,{at:[r,-.22,0],rot:[0,0,.35],...n}),t.add(Vt(a=>[r+.125,-.2+a*.5,0],1,.032,7),e,n)};return s(i?-.2:0),i?(s(.2),t.add(Te(.47,.1,.07,.03,2),e,{at:[.125,.3,0],...n})):t.add(Vt(r=>[.125+Math.sin(r*2.2)*.16,.3-r*.24,0],8,r=>.05*(1-r*.7),7),e,n),t.build()});function Bp(i=1.1,t=1.95){let e=new ct;e.add(Te(i,.2,t,.085,3),"#ffffff",{rough:.75,ao:[-.12,.06,.78]});for(let n=0;n<9;n++){let s=-.36+n%3*.36,r=-.62+(n/3|0)*.62;e.add(nt(.04,.012,.04,8,4),"#e6c9ad",{at:[s,.1,r],rough:.9})}return e.build()}function zp(i=Pe){let t=new ct;return t.add(Xe(1,40,(n,s)=>{let r=dt(12,-120,s*s*.7+s*.3);return[(n-.5)*260,0,r]}),(n,s,r)=>Xt(Xt("#7cc97a","#93d488",ze(8,-8,r)),"#c3e6a4",ze(-8,-60,r)),{rough:.95}),t.mesh(i,!1,!0)}var kp=(i,t)=>{let e=new ct;e.add(Vt(n=>[Math.sin(n*2)*.03,n*.36,0],3,.022,5),"#4fae5e");for(let n of[-1,1])e.add(nt(.1,.02,.05,8,4),"#5cc06a",{at:[n*.1,.12,0],rot:[0,0,n*.5]});for(let n=0;n<6;n++){let s=n/6*rt;e.add(nt(.085,.1,.03,8,6),i,{at:[Math.sin(s)*.115,.44+Math.cos(s)*.115,.02],rot:[0,0,-s],rough:.5,glow:.05})}return e.add(nt(.07,.07,.045,10,6),t,{at:[0,.44,.05],rough:.5,glow:.1}),e.build()},Vp=()=>new ct().add(Vt(i=>[(i-.5)*.2,0,0],1,.045,7),"#ffffff",{rough:.4}).build(),cv=(i,t,e,n=1)=>{let s=Pn[t];t===5?i.add(cn(.34*n,.3),s,{at:e,rough:.18}):t===1?i.add(ii(.22*n,.5,.58),s,{at:e,rough:.25}):i.add(nt(.17*n,.17*n,.17*n,16,10),s,{at:e,rough:.15})};function Ic(i,t,e){let n=new ct,s=_n(e),r=_n(e+7);n.add(Vt(l=>[Math.sin(l*2)*.08,l*1.7,0],8,l=>.2-l*.06,14),(l,c)=>Xt("#a8622f","#c98447",ht(c*.6)),{rough:.6}),n.add(Vt(l=>{let c=.2-l*.055,h=l*15;return[Math.sin(l*2)*.08+Math.sin(h)*c,l*1.7,Math.cos(h)*c]},40,.035,6),"#fff2e2",{rough:.4});let a=[[0,2.5,0,.85],[-.72,2.2,.05,.62],[.72,2.2,.05,.62],[-.35,3,0,.62],[.4,2.95,0,.58],[0,2.05,.35,.55],[0,2.4,-.5,.7]];for(let[l,c,h,u]of a)n.add(nt(u,u*.94,u,22,14),(d,m)=>Xt(t,i,ht((m+c-1.7)*.75)),{at:[l,c,h],rough:.92,glow:.04});for(let l=0;l<9;l++){let c=a[l%6],h=(s()-.5)*2.2,u=(s()-.3)*1.4;cv(n,r()*7|0,[c[0]+Math.sin(h)*Math.cos(u)*c[3]*.98,c[1]+Math.sin(u)*c[3]*.93,c[2]+Math.cos(h)*Math.cos(u)*c[3]*.98],.95)}let o=n.mesh();return o.name="tree",o}function no(i,t,e=2){let n=new ct,s=e+.75;n.add(Vt(o=>[0,o*e,0],1,.075,10),"#fffaf2",{rough:.4}),n.add(nt(.95,.95,.27,40,24),(o,l)=>Xt(i,"#ffffff",ht(l*.12)),{at:[0,s,0],rough:.12});for(let o of[1,-1])n.add(Vt(l=>{let c=.86*(1-l)**.8,h=l*3.1*rt*o;return[Math.cos(h)*c,Math.sin(h)*c,o*.27*Math.sqrt(Math.max(0,1-(c/.95)**2))]},90,l=>dt(.075,.05,l),8),t,{at:[0,s,0],rough:.12});let r=e-.12;for(let o of[-1,1])n.add(nt(.2,.11,.07,14,8),i,{at:[o*.2,r,.08],rot:[0,0,o*.3],rough:.3});n.add(nt(.07,.07,.07,10,8),Ps,{at:[0,r,.12],rough:.2});let a=n.mesh();return a.name="lolly",a}function Uu(i="#ff5f7f"){let t=new ct,e=s=>{if(s<.68)return[0,s/.68*2.2,0];let r=(s-.68)/.32*Math.PI*1.08;return[.42-Math.cos(r)*.42,2.2+Math.sin(r)*.42,0]};t.add(Vt(e,40,.14,14),"#fffaf4",{rough:.16});for(let s of[0,Math.PI])t.add(Vt(r=>{let a=e(r),o=r*34+s,l=r<.68?0:(r-.68)/.32*Math.PI*1.08,c=[Math.cos(l),-Math.sin(l)],h=Math.cos(o)*.118;return[a[0]-c[0]*h,a[1]-c[1]*h,Math.sin(o)*.118]},150,.052,6),i,{rough:.16});let n=t.mesh();return n.name="cane",n}function Lc(i){let t=new ct,e=_n(i);[[-.62,0,.46],[.6,.1,.5],[0,.28,.62],[0,-.45,.5]].forEach(([s,r,a],o)=>{let l=Is[e()*7|0];t.add(ue([[0,0],[a*1.02,0],[a*1.08,a*.25],[a*.8,a*1.2],[a*.45,a*1.55],[0,a*1.62]],24,3),(c,h)=>Xt(l,"#ffffff",ht(h/a*.35)),{at:[s,0,r],rough:.6,glow:.08});for(let c=0;c<14;c++){let h=e()*a*1.2,u=e()*rt,d=a*(1.09-h/a*.3);t.add(nt(.03,.03,.03,5,4),"#ffffff",{at:[s+Math.sin(u)*d,h,r+Math.cos(u)*d],rough:.3})}});let n=t.mesh();return n.name="gumdrops",n}function Fu(i,t,e){let n=new ct;n.add(ue([[0,5.2],[1.5,5],[2.9,3.9],[3.7,2.2],[4.1,.6],[4.3,0]],48,4,(r,a,o,l)=>[o*(1+.025*Math.sin(r*9+l)),l]),(r,a)=>Xt(t,i,ht(a/5)),{rough:.8}),n.add(ue([[0,5.32],[1.55,5.12],[2.75,4.25],[3.2,3.5],[3.1,3.42]],72,4,(r,a,o,l)=>{let c=ht((a-.4)/.6),h=(.5+.5*Math.sin(r*5))*.6+(.5+.5*Math.sin(r*8+1))*.5;return[o+c*h*.42,l-c*h*1.25]}),e,{rough:.12}),n.add(nt(.62,.6,.62,24,16),"#f0304c",{at:[0,5.75,0],rough:.12});let s=_n(3);for(let r=0;r<40;r++){let a=s()*rt,o=3.3+s()*1.7,l=dt(3.32,1.75,(o-3.3)/1.75);n.add(Vt(c=>[(c-.5)*.32,0,0],1,.07,5),Pn[r%7],{at:[Math.sin(a)*l,o,Math.cos(a)*l],rot:[0,a,s()*3],rough:.3})}return n.mesh(Pe,!1,!1)}function io(i,t,e,n,s,r=Pe){let a=new ct;if(a.add(nt(e,n,e*.6,48,24),(o,l)=>Xt(t,i,ht(l/n)),{rough:.95}),s){let o=_n(s);for(let l=0;l<34;l++){let c=o()*Math.PI,h=.15+o()*1.1,u=[Math.cos(c)*Math.cos(h),Math.sin(h),Math.sin(c)*Math.cos(h)];a.add(nt(.45,.3,.45,10,6),hv(o,["#ffffff","#ffd3e4","#ffe9a8","#d8ccff"]),{at:[u[0]*e,u[1]*n,u[2]*e*.6],rough:.8})}}return a.mesh(r,!1,!1)}var hv=(i,t)=>t[i()*t.length|0];function Ou(i,t="#ffffff"){let e=new ct,n=_n(i);return[[-1.5,0,.75],[-.6,.35,1],[.5,.5,1.1],[1.5,.1,.85],[0,-.15,1],[2.2,-.15,.5],[-2.2,-.15,.5]].forEach(([s,r,a])=>e.add(nt(a,a*.85,a*.8,20,14),(o,l)=>Xt("#efeaff",t,ht((l+r)*.9+.7)),{at:[s,r,n()*.5],rough:1,glow:.3})),e.mesh(Pe,!1,!1)}function Gp(i){let t=20.5-i*.84;return new ct().add(Xe(8,90,(e,n)=>{let s=Math.PI*(1-n),r=e*rt;return[Math.cos(s)*(t+.43*Math.cos(r)),Math.sin(s)*(t+.43*Math.cos(r)),.43*Math.sin(r)]},!0),"#ffffff").build()}function Hp(){let i=new xe,t=new xe;i.add(t);let e=new ct,n=3.2,s=f=>{let x=Math.cos(f),p=Math.sin(f);return[Math.sign(x)*Math.abs(x)**(2/n),Math.sign(p)*Math.abs(p)**(2/n)]},r=(f,x,p,g,v,S)=>Xe(72,10,(b,P)=>{let[C,y]=s(b*rt),E=dt(p,g,P),w=S?1+.012*Math.sin(b*rt*26):1;return[C*(.98*E+v)*w,dt(f,x,P),y*(.62*E+v)*w]},!0);e.add(r(.42,1.02,.78,1,0,1),(f,x)=>Xt("#e0a152","#ffd890",ht((x-.4)*1.7)),{rough:.7}),e.add(Wi(r(.46,1.02,.74,.95,0)),"#ffe3b0",{rough:.8}),e.add(Xe(40,3,(f,x)=>{let[p,g]=s(f*rt);return[p*.9*x,.84,g*.56*x]},!0),"#e8b46c",{rough:.8}),e.add(Wi(Xe(40,3,(f,x)=>{let[p,g]=s(f*rt);return[p*.77*x,.42,g*.48*x]},!0)),"#c98a3f");for(let f=0;f<3;f++)e.add(Vt(x=>{let[p,g]=s(x*rt),v=dt(.8,.97,f/2.6);return[p*(.985*v+.012),.5+f*.16,g*(.63*v+.012)]},72,.014,4),"#c98a3f",{rough:.8});let a=f=>(.5+.5*Math.sin(f*9))*.7+(.5+.5*Math.sin(f*13+2))*.3;e.add(Xe(110,10,(f,x)=>{let p=f*rt,[g,v]=s(p),S=x*Math.PI*1.25-.5,b=ht((x-.6)/.4)*a(p)*.24;return[g*(.965+Math.sin(S)*.075),1.03+Math.cos(S)*.07-b,v*(.605+Math.sin(S)*.075)]},!0),"#ff8fc0",{rough:.2});for(let f of[-1,1])e.add(cn(.34,.2),"#ff5f8f",{at:[0,.68,f*.6],rot:[0,f>0?0:Math.PI,0],rough:.2});e.add(Vt(f=>[.95+f*.75,.62+Math.sin(f*Math.PI)*-.1+f*.16,0],10,.035,8),"#ff5f8f",{rough:.3}),e.add(Vt(f=>[-.55+f*1.1,.34,0],1,.05,8),"#c98a3f");let o=e.mesh();t.add(o);let l=new ct;l.add(ue([[0,.09],[.24,.09],[.32,.06],[.34,0],[.32,-.06],[.24,-.09],[0,-.09]],28,2),"#d8944a",{rot:[Math.PI/2,0,0],rough:.85}),l.add(ue([[0,.12],[.2,.12],[.25,.08],[.25,-.08],[.2,-.12],[0,-.12]],24,2),"#ffb3d1",{rot:[Math.PI/2,0,0],rough:.25});for(let f=0;f<6;f++)for(let x of[-1,1])l.add(nt(.03,.03,.02,8,6),"#ffffff",{at:[Math.sin(f*1.047)*.15,Math.cos(f*1.047)*.15,x*.125],rough:.3});l.add(nt(.065,.065,.16,12,8),Ps,{rough:.2});let c=l.build(),h=[[-.58,.6],[.58,.6],[-.58,-.6],[.58,-.6]].map(([f,x])=>{let p=new sn(c,Pe);return p.castShadow=!0,p.position.set(f,.34,x*.98),i.add(p),p}),u=_n(17),d=[],m=.93;for(let[f,x,p,g]of[[5,3,.3,.3],[6,3,.29,.31],[5,3,.3,.29],[4,3,.3,.27],[4,2,.27,.26],[3,2,.25,.24],[2,2,.22,.2],[1,1,0,0]]){let v=[];for(let S=0;S<f;S++)for(let b=0;b<x;b++)v.push([(S-(f-1)/2)*p+(u()-.5)*.07,m+u()*.04-Math.abs(S-(f-1)/2)*.035,(b-(x-1)/2)*g+(u()-.5)*.06,u()*rt,u()*rt]);v.sort(()=>u()-.5),d.push(...v),m+=.185}return{root:i,sq:t,body:o,wheels:h,slots:d,key:"wagon",r:1,h:1.5}}var uv={cookie:["#eeb56b","#d58d43","#7a4022","#5c2c14"],straw:["#ffe3ec","#f3bfd0","#c74a72","#9a2f56"],choco:["#a8683f","#83492a","#4e2613","#371809"],cream:["#fff0d2","#ecd09c","#c98a4a","#9c6330"]};function Wp(i="cookie"){let[t,e,n,s]=uv[i],r=new xe,a=new ct,o=new ct,l=new ct,c=[],h=[],u=(M,R,D)=>{for(;R.length<M.p.length/3;)R.push(D)},d=0,m=(M,R)=>Xt(e,t,ht(R*.22+.25)),f={rough:.82},x=[],p=(M,R,D,L=1,U=0)=>{let k=new En;k.moveTo(-.34*L,-.5*L),k.lineTo(-.34*L,.22*L),k.absarc(0,.22*L,.34*L,Math.PI,0,!0),k.lineTo(.34*L,-.5*L),k.closePath(),l.add(zn(k,.1,.1*L,10),Wn,{at:[M,R,D],rot:[0,U,0],rough:.5});let q=Math.sin(U),V=Math.cos(U),J=l.p.length/3;l.add(zn(k,.06,.01,10,1),"#ffd95e",{at:[M+q*.16,R,D+V*.16],rot:[0,U,0],scale:.86,glow:.75,rough:.3}),x.push({x:M,y:R,z:D+.16,s:L,a:J,b:l.p.length/3,on:!0,k:1}),l.add(Te(.06*L,1*L,.06,.02,1),Wn,{at:[M+q*.2,R,D+V*.2],rot:[0,U,0]}),l.add(Te(.6*L,.06*L,.06,.02,1),Wn,{at:[M+q*.2,R+.05*L,D+V*.2],rot:[0,U,0]})},g=(M,R,D,L,U,k)=>{let q=[M,0,R];a.add(Xe(46,Math.round(L/.3),(X,tt)=>{let pt=X*rt,Lt=tt*L,te=D*(1.06-.06*ze(0,L*.25,Lt));return[Math.sin(pt)*te,Lt,Math.cos(pt)*te]},!0),m,{at:q,...f}),u(a,c,d);for(let X=0;X<14;X++){let tt=X/14*rt;l.add(nt(D*.27,.24,D*.27,14,10),Wn,{at:[M+Math.sin(tt)*D*1.03,L-.02,R+Math.cos(tt)*D*1.03],rough:.45})}o.add(ue([[D*1.24,L+.12],[D*1.1,L+.5],[D*.72,L+U*.42],[D*.34,L+U*.74],[.06,L+U],[0,L+U]],40,5),(X,tt)=>Xt(s,n,ht((tt-L)/U+.15)),{at:q,rough:.3}),u(o,h,5+d++);let V=_n(k),J=[V()*6,V()*6];l.add(ue([[0,L+U+.04],[.12,L+U-.06],[D*.4,L+U*.72],[D*.62,L+U*.53],[D*.66,L+U*.5],[D*.58,L+U*.5]],56,3,(X,tt,pt,Lt)=>{let te=ht((tt-.4)/.5),K=((.5+.5*Math.sin(X*5+J[0]))*.65+(.5+.5*Math.sin(X*7+J[1]))*.35)*te*U*.2;return[pt+.035+K*D/U*.62,Lt-K]}),Wn,{at:q,rough:.4}),l.add(ue([[D*1.27,L+.16],[D*1.3,L+.06],[D*1.05,L]],36,1),Wn,{at:q,rough:.5}),l.add(ii(.42,.4),Ps,{at:[M,L+U+.34,R],rough:.2,glow:.3})};g(-5.7,-.6,1.15,5.7,3.1,3),g(5.7,-.6,1.15,5.7,3.1,4),g(-3.2,-2.1,1.3,8,3.6,5),g(3.2,-2.1,1.3,8,3.6,6),g(0,-2.6,1.75,9.9,4.4,7);for(let M of[-1,1])a.add(Te(3.7,4.1,2.4,.2,3,.3),m,{at:[M*3.55,2.02,-1],...f}),u(a,c,M<0?10:11);a.add(Te(4,4.4,1,.1,2,.4),m,{at:[0,2.2,-2.2],...f});for(let M=0;M<9;M++)for(let R of[-1,1])l.add(nt(.27,.25,.3,14,10),Wn,{at:[R*(2.35+M*.36),4.12,.12],rough:.45});for(let M of[-1,1]){for(let R=0;R<2;R++)l.add(Vt(D=>[M*(2.6+R*1.05+D*1),3.55-Math.sin(D*Math.PI)*.32,.24],16,.07,7),Wn,{rough:.4});for(let R=0;R<7;R++)l.add(ue([[0,.34],[.12,.3],[.21,.05],[.2,0]],14,3),Pn[(R+(M>0?3:0))%7],{at:[M*(2.5+R*.43),0,.55],rough:.3,glow:.08})}let v=new En;v.moveTo(-2.15,0),v.lineTo(-2.15,3),v.absarc(0,3,2.15,Math.PI,0,!0),v.lineTo(2.15,0),v.closePath();let S=new rs;S.moveTo(-1.45,0),S.lineTo(-1.45,2.75),S.absarc(0,2.75,1.45,Math.PI,0,!0),S.lineTo(1.45,0),S.closePath(),v.holes.push(S),a.add(zn(v,1.9,.06,28,2),m,{at:[0,0,.75],...f}),u(a,c,12);for(let M=0;M<=16;M++){let R=Math.PI-M/16*Math.PI;l.add(nt(.2,.2,.18,14,10),Wn,{at:[Math.cos(R)*2.18,3+Math.sin(R)*2.18,1.72],rough:.45})}for(let M=0;M<7;M++)for(let R of[-1,1])l.add(nt(.2,.2,.18,14,10),Wn,{at:[R*2.18,2.62-M*.42,1.72],rough:.45});l.add(cn(1.05,.22),"#ff5f8f",{at:[0,4.98,1.85],rough:.16,glow:.1}),p(-3.05,2.15,.24,1),p(-4.35,2.15,.24,1),p(3.05,2.15,.24,1),p(4.35,2.15,.24,1);for(let M of[-1,1])p(M*5.7,4.3,.62,.9,0),p(M*3.2,5.6,-.74,1.05,0),p(M*3.2,7.1,-.74,.7,0);p(0,7.1,-.78,1.35,0),l.add(ii(.5,.3),Ps,{at:[0,8.9,-.72],rough:.2,glow:.3});let b=new ct;b.add(Te(3.3,4.6,.1,.03,1),(M,R)=>Math.sin(M*9)>0?"#ffd6e6":"#ffeaf2",{at:[0,2.2,-.55],glow:.55});for(let M of[-1,1])b.add(Te(.1,4.4,2.2,.03,1),"#ffc9dd",{at:[M*1.5,2.1,.5],glow:.35});b.add(Te(3,.06,2.6,.02,1),"#ff7fae",{at:[0,.05,.7],glow:.2});for(let M=0;M<5;M++)b.add(cn(.32,.2),Pn[[5,1,2,3,4][M]],{at:[(M-2)*.5,3.25-Math.cos((M-2)*.55)*.28,-.42],glow:.4});b.add(ni(.42,.05,24,6),Ps,{at:[0,3.15,.5],rot:[Math.PI/2,0,0],glow:.5});for(let M=0;M<7;M++){let R=M/7*rt;b.add(nt(.075,.11,.075,8,6),"#fff6c8",{at:[Math.sin(R)*.42,3.28,.5+Math.cos(R)*.42],glow:1.4})}b.add(Vt(M=>[0,3.15+M*.9,.5],1,.025,5),Ps);let P=[-1,1].map(M=>{let R=new En;R.moveTo(0,.02),R.lineTo(0,2.75);let D=12;for(let q=0;q<=D;q++){let V=q/D*Math.PI/2;R.lineTo(1.4-Math.cos(V)*1.4,2.75+Math.sin(V)*1.4)}R.lineTo(1.4,.02),R.closePath();let L=new ct;L.add(zn(R,.12,.03,6,2),(q,V)=>Xt("#6d351b","#a05a30",ht(V*.3)),{rough:.3});for(let q=0;q<2;q++)for(let V=0;V<3;V++)L.add(Te(.52,.68,.06,.05,2),"#b06a3c",{at:[.4+q*.62,.55+V*.85,.09],rough:.28});L.add(cn(.62,.22),"#ff5f8f",{at:[.72,1.75,.17],rough:.15,glow:.12}),L.add(nt(.1,.1,.1,14,10),Ps,{at:[1.2,1.25,.16],rough:.15,glow:.15});let U=L.mesh(),k=new xe;return U.scale.x=1,M>0&&(U.scale.x=-1),k.position.set(M*1.42,0,1.5),k.add(U),k}),C=a.mesh(),y=o.mesh(),E=l.mesh(),w=b.mesh(Pe,!1,!1);return r.add(C,y,E,w,...P),C.userData.part=Uint8Array.from(c),y.userData.part=Uint8Array.from(h),{root:r,wall:C,roof:y,trim:E,room:w,doors:P,wins:x,h:14.5}}function Xp(){let i=new ct;i.add(ue([[0,.1],[8.6,.1],[9.3,.1],[9.6,.06],[9.7,-.1]],72,1),(t,e,n)=>{let s=Math.hypot(t,n),r=Math.atan2(t,n);return s>8.6?"#fff4ea":s>6.3?Math.sin(r*18)>0?"#ffc0d8":"#ffd6e4":s>5.9?"#fff4ea":"#ffd0e0"},{rough:.55}),i.add(ue([[0,.115],[5.9,.115]],72,1),"#ffe0ea",{rough:.55}),i.add(cn(4.6,.01),"#ffb2cf",{at:[0,.1,.3],rot:[-Math.PI/2,0,0],scale:[1,1,.035],rough:.55});for(let t=0;t<40;t++){let e=t/40*rt;i.add(nt(.22,.17,.22,12,8),t%2?"#fff7ee":Pn[t/2%7|0],{at:[Math.sin(e)*9.15,.12,Math.cos(e)*9.15],rough:.3})}return i.add(Te(3,.06,6.5,.03,2),"#ff86ae",{at:[0,.13,-4.6],rough:.7}),i.mesh(Pe,!1,!0)}function fv(i,t,e,n,s,r,a){let o=new ct,l=rt/4,c=-rt/8+a*l,h=c+l/2,u=[Math.sin(h)*i*.5,t*.5,Math.cos(h)*i*.5],d=[-u[0],-u[1],-u[2]],m=(v,S,b)=>[Math.sin(v)*S+d[0],b+d[1],Math.cos(v)*S+d[2]];o.add(Xe(14,1,(v,S)=>{let b=c+v*l;return[Math.sin(b)*i,S*t,Math.cos(b)*i]}),(v,S)=>Xt(e,"#ffffff",ht(S*.35)),{at:d,rough:.45});let f=v=>{let S=(.5+.5*Math.sin(v*12+r))*.17;return[[i,t-.18-S],[i+.055,t-.15-S],[i+.05,t-.07],[i-.02,t+.015],[i*.8,t+.035],[0,t+.035]]};o.add(Xe(26,5,(v,S)=>{let b=c+v*l,P=f(b)[Math.round(S*5)];return[Math.sin(b)*P[0],P[1],Math.cos(b)*P[0]]}),Wn,{at:d,rough:.4});for(let v of[c,c+l])for(let[S,b,P]of[[0,.2,"#ffdf98"],[.2,.27,Wn],[.27,.33,"#ff6f9c"],[.33,t-.05,"#ffdf98"],[t-.05,t+.03,Wn]]){let C=Xe(1,1,(y,E)=>{let w=dt(S,b,E);return[Math.sin(v)*y*i,w,Math.cos(v)*y*i]});o.add(C,P,{at:d,rough:.8}).add(Wi(C),P,{at:d,rough:.8})}let x=v=>((v-c)%rt+rt)%rt<l-1e-4,p=Math.round(i*13),g=Math.round(i*8);for(let v=0;v<p;v++){let S=v/p*rt;x(S)&&o.add(nt(.1,.09,.1,10,8),Wn,{at:m(S,i+.02,.05),rough:.45})}for(let v=0;v<g;v++){let S=(v+.5*(r%2))/g*rt;x(S)&&(v%2?o.add(cn(.24,.25),n,{at:m(S,i+.03,.28),rot:[0,S,0],rough:.2}):o.add(nt(.085,.085,.06,12,8),Pn[s[(r+v)%s.length]],{at:m(S,i+.03,.28),rot:[0,S,0],rough:.15}))}return{m:o.mesh(),C:u}}function qp(i,t){let e=new xe,n=new ct,s=[1.28,1,.74,.5],r=.62,a=.12,o=[];n.add(ue([[0,.12],[1.42,.12],[1.5,.06],[1.42,0]],48,1),"#fff6dd",{rough:.3});for(let c=0;c<24;c++){let h=c/24*rt;n.add(nt(.07,.07,.07,8,6),Ps,{at:[Math.sin(h)*1.44,.06,Math.cos(h)*1.44],rough:.2,glow:.2})}e.add(n.mesh());for(let c=0;c<i;c++){for(let h of[0,1,3,2]){let{m:u,C:d}=fv(s[c],r,Is[t[c%t.length]],Nu[t[c%t.length]],t,c,h);u.position.set(d[0],a+d[1],d[2]),e.add(u),o.push({m:u,home:u.position.clone(),t:c,on:!0,g:1})}a+=r}let l=[-1,0,1].map(c=>{let h=new ct,u=.5;h.add(Vt(x=>[0,x*u,0],14,.055,10),(x,p)=>Math.sin(p*30+Math.atan2(x,.05))>0?["#7fd0ff","#ff8fc0","#ffd84d"][c+1]:"#ffffff",{rough:.3}),h.add(Vt(x=>[0,u+x*.07,0],1,.012,5),"#5a2a1a");let d=h.mesh(),m=new ct().add(ue([[0,0],[.06,.05],[.07,.12],[.03,.24],[0,.3]],12,3),(x,p)=>Xt("#ff6a1a","#ffd95a",ht(1-p*3.4)),{glow:1.1}).mesh(Pe,!1,!1);m.position.y=u+.03,d.add(m),d.scale.setScalar(1.25);let f=i>1?s[i-1]*.62:.6;return d.position.set(c*f,a-.02,c===0?-.08:.1),e.add(d),{m:d,f:m,lit:!0,r:.3}});return{root:e,parts:o,tiers:i,candles:l,top:a,h:a+.8}}function Yp(){let i=new xe,t=new xe;i.add(t);let e=new ct,n=(r,a)=>Math.sqrt(Math.max(.01,1-r*r-a*a))*.8;e.add(nt(1.12,1.12,.8,40,26),(r,a)=>Xt("#ffcf5e","#fff3b8",ht(a*.55+.55)),{rough:.45,glow:.5});for(let[r,a,o]of[[-.78,-.42,.15],[.74,-.5,.11],[.86,.02,.08],[-.5,-.82,.09]])e.add(nt(o,o,.04,14,8),"#f3bd4c",{at:[r,a,n(r/1.12,a/1.12)*1],rot:[-a*.7,r*.9,0],glow:.3});e.add(ni(.74,.15,40,12),"#fffaf2",{at:[-.12,.86,.05],rot:[.3,0,.16],scale:[1,1,.9],rough:.7,glow:.15}),e.add(Vt(r=>[-.12-r*.2+r*r*1.5,.9+Math.sin(r*2.3)*1.05,.02],26,r=>.74*(1-r)**.8+.05,22),(r,a)=>Math.sin(a*13-r*5)>0?"#7f8ff5":"#a9b8ff",{rough:.7,glow:.2}),e.add(ii(.3,.5,.55),"#fff6d0",{at:[1.22,1.66,.06],rough:.3,glow:.6});let s=Cn(e,n,{y:-.02,dx:.36,s:2.3,my:.15,cx:.66,cy:.1});return t.add(e.mesh(Pe,!1,!1),s.eyes,s.happy,s.smile,s.open),{root:i,sq:t,...s,feet:[],aL:null,aR:null,r:1.5,h:1,key:"moon"}}function Qp(){let i=new ct,t="#ffffff",e={rough:.5,glow:.3};return i.add(nt(.3,.27,.17,20,14),t,{at:[0,-.52,0],...e}),i.add(Vt(s=>[-.1,-.42+s*.42,.02],3,.095,12),t,e),i.add(nt(.1,.13,.13,12,8),t,{at:[.05,-.36,.08],...e}),i.add(nt(.1,.13,.13,12,8),t,{at:[.18,-.4,.07],...e}),i.add(Vt(s=>[-.24-Math.sin(s*1.4)*.1,-.58+s*.2,.06],4,.085,10),t,e),i.add(Vt(s=>[Math.cos(s*rt)*.21,-.83,Math.sin(s*rt)*.13],24,.06,8),"#ff8fb8",{rough:.3,glow:.2}),i.mesh(Pe,!1,!1)}function dv(i){let t=new za,e=i.match(/[A-Za-z]|-?[\d.]+/g),n=0,s="",r=0,a=0,o=()=>+e[n++];for(;n<e.length;)if(/[A-Za-z]/.test(e[n])&&(s=e[n++]),s==="M")r=o(),a=o(),t.moveTo(r,-a),s="L";else if(s==="L")r=o(),a=o(),t.lineTo(r,-a);else if(s==="H")r=o(),t.lineTo(r,-a);else if(s==="V")a=o(),t.lineTo(r,-a);else if(s==="Q"){let l=o(),c=o();r=o(),a=o(),t.quadraticCurveTo(l,-c,r,-a)}else if(s==="C"){let l=o(),c=o(),h=o(),u=o();r=o(),a=o(),t.bezierCurveTo(l,-c,h,-u,r,-a)}else(s==="Z"||s==="z")&&t.currentPath&&t.currentPath.closePath();return t}function Zp(){let i="おかしのくにのパレード",t=["#ff4f86","#ff8f2e","#ffc21a","#4fbf5f","#3ba4ea","#9a6cf0"],e=[],n=0,s=.0108;[...i].forEach((r,a)=>{let[o,l]=Up[r],c=dv(l),h=c.toShapes(!0);(!h.length||h.some(f=>f.holes.length>2))&&(h=c.toShapes(!1));let u=new ct;for(let f of h)u.add(zn(f,6,7.5,5,2),"#fffaf4",{at:[-o/2,38,-7],rough:.4,glow:.12}),u.add(zn(f,12,2.6,5,2),(x,p)=>Xt(t[a%6],"#ffffff",ht((p-10)/260)),{at:[-o/2,38,5],rough:.14,glow:.1});let d=u.mesh(Pe,!1,!1);d.scale.setScalar(s);let m={m:d,x:n+o/2*s,w:o*s,r:.5};n+=o*s*1.015,e.push(m)});for(let r of e)r.x-=n/2;return e}var mv=118,Xn=60/mv,Bu=i=>440*2**((i-69)/12),Jp=[[36,[60,64,67]],[41,[60,65,69]],[43,[59,62,67]],[36,[60,64,67]],[45,[60,64,69]],[41,[60,65,69]],[43,[59,65,67]],[36,[60,64,67]]],gv=[[0,67,.5],[.5,72,.5],[1,72,.5],[1.5,74,.5],[2,76,1],[3,79,1],[4,77,.5],[4.5,76,.5],[5,77,.5],[5.5,79,.5],[6,81,2],[8,79,.5],[8.5,77,.5],[9,74,.5],[9.5,77,.5],[10,79,1],[11,74,1],[12,76,.5],[12.5,74,.5],[13,72,.5],[13.5,74,.5],[14,76,2],[16,81,1],[17,76,.5],[17.5,77,.5],[18,76,.5],[18.5,74,.5],[19,72,1],[20,77,1],[21,81,.5],[21.5,79,.5],[22,77,.5],[22.5,76,.5],[23,74,1],[24,74,.5],[24.5,76,.5],[25,77,.5],[25.5,79,.5],[26,81,.5],[26.5,79,.5],[27,77,.5],[27.5,74,.5],[28,72,1],[29,76,.5],[29.5,79,.5],[30,84,2]],zu={cake:["bell",[[0,3],[.5,4]]],pudding:["boing",[[0,1]]],bear:["tuba",[[0,0],[.5,2]]],ice:["flute",[[0,3,.3],[.33,4,.3],[.66,5,.5]]],donut:["marimba",[[0,4],[.33,3],[.66,2]]],cotton:["ooh",[[0,3,.9]]],candy:["glock",[[0,3],[.25,4],[.5,5],[.75,4]]],cookie:["xylo",[[0,3],[.25,3],[.5,4]]],hotcake:["uke",[[0,1],[.5,1]]],choco:["reed",[[0,2,.4],[.5,4,.45]]]},Dc=class{constructor(){this.ctx=null,this.beat=0,this.pf=0,this.next=0,this.line=[],this.level=0,this.party=0,this.on=!1,this.onSing=null,this.combo=0,this.comboT=0,this.log=null}unlock(){try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}if(!this.ctx){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let e;try{e=new t({latencyHint:"interactive"})}catch{return}this.build(e)}if(this.ctx.state!=="running"){let t=this.ctx.resume();t&&t.catch(()=>{})}if(!this.primed){this.primed=!0;let t=this.ctx.createBufferSource();t.buffer=this.ctx.createBuffer(1,1,this.ctx.sampleRate),t.connect(this.ctx.destination),t.start(0)}}build(t){this.ctx=t;let e=p=>{let g=t.createGain();return g.gain.value=p,g},n=t.sampleRate,s=t.createDynamicsCompressor();s.threshold.value=-16,s.knee.value=14,s.ratio.value=5,s.attack.value=.004,s.release.value=.16,this.master=e(.92),s.connect(this.master),this.master.connect(t.destination),this.music=e(.7),this.fx=e(.85),this.music.connect(s),this.fx.connect(s);let r=n*1.5|0,a=t.createBuffer(2,r,n);for(let p=0;p<2;p++){let g=a.getChannelData(p),v=0;for(let S=0;S<r;S++){let b=S/r;v+=(Math.random()*2-1-v)*(.65-b*.5),g[S]=v*(1-b)**3.2*(S<n*.008?0:1)}}let o=t.createConvolver();o.buffer=a,this.rev=e(.5),this.rev.connect(o),o.connect(s);let l=e(.2),c=e(.3);this.music.connect(l),this.fx.connect(c),l.connect(this.rev),c.connect(this.rev);let h=t.createBuffer(1,n*1.2|0,n),u=h.getChannelData(0);for(let p=0;p<u.length;p++)u[p]=Math.random()*2-1;this.noiseB=h;let d=t.createBuffer(1,n*1.1|0,n),m=d.getChannelData(0),f=Math.round(n/261.63),x=new Float32Array(f);for(let p=0;p<f;p++)x[p]=Math.random()*2-1;for(let p=0;p<3;p++)for(let g=0;g<f;g++)x[g]=(x[g]+x[(g+1)%f])/2;for(let p=0,g=0;p<m.length;p++){m[p]=x[g]*1.6;let v=(g+1)%f;x[g]=(x[g]+x[v])*.4985,g=v}this.pluckB=d,this.pluckF=n/f,this.sync()}sync(){this.t0=this.ctx.currentTime,this.b0=this.beat,this.next=Math.ceil(this.beat*4+.5)}at(t){return this.t0+(t-this.b0)*Xn}get running(){return this.ctx&&this.ctx.state==="running"}update(t){if(this.beat+=t/Xn,this.running){let e=this.ctx;if(e.currentTime!==this.lastT?(this.lastT=e.currentTime,this.still=0):this.still=(this.still||0)+t,this.still<.25){let s=this.b0+(e.currentTime-this.t0)/Xn,r=s-this.beat;Math.abs(r)>.5?this.sync():this.beat+=r*Math.min(1,t*5)}let n=0;for(;this.at(this.next/4)<e.currentTime+.16&&n++<24;){let s=this.at(this.next/4);s>e.currentTime-.03&&this.step(this.next,Math.max(s,e.currentTime)),this.next++}}}env(t,e,n,s,r){let a=this.ctx.createGain();return a.gain.setValueAtTime(1e-4,t),a.gain.linearRampToValueAtTime(n,t+e),a.gain.exponentialRampToValueAtTime(8e-4,t+e+s),a.connect(r),a}osc(t,e,n,s,r,a,o){let l=this.ctx.createOscillator();return l.type=t,l.frequency.setValueAtTime(e,n),a&&l.frequency.exponentialRampToValueAtTime(a,n+(o||s)),l.connect(r),l.start(n),l.stop(n+s+.05),l}filt(t,e,n,s){let r=this.ctx.createBiquadFilter();return r.type=t,r.frequency.value=e,r.Q.value=n,r.connect(s),r}noise(t,e,n,s,r,a,o=this.music,l){let c=this.ctx.createBufferSource();c.buffer=this.noiseB;let h=this.env(t,.002,n,e,o),u=this.filt(s,r,a,h);return l&&(u.frequency.setValueAtTime(r,t),u.frequency.exponentialRampToValueAtTime(l,t+e)),c.connect(u),c.start(t,Math.random()*.2,e+.1),c}note(t,e,n,s=1,r=.5,a=this.music){let o=Bu(e),l=this.ctx,c=a,h;switch(t){case"bell":h=this.env(n,.002,.2*s,1.1,c),this.osc("sine",o,n,1.1,h),h=this.env(n,.002,.07*s,.5,c),this.osc("sine",o*3.01,n,.5,h);break;case"glock":h=this.env(n,.001,.13*s,.7,c),this.osc("sine",o*2,n,.7,h),h=this.env(n,.001,.05*s,.22,c),this.osc("sine",o*5.4,n,.22,h);break;case"marimba":h=this.env(n,.002,.34*s,.34,c),this.osc("sine",o,n,.34,h),h=this.env(n,.001,.1*s,.07,c),this.osc("sine",o*3.93,n,.07,h);break;case"xylo":h=this.env(n,.001,.2*s,.17,c),this.osc("triangle",o,n,.17,h),h=this.env(n,.001,.12*s,.05,c),this.osc("sine",o*3,n,.05,h);break;case"boing":{h=this.env(n,.006,.3*s,.42,c);let u=this.osc("triangle",o*.7,n,.42,h,o*1.02,.07),d=l.createOscillator(),m=l.createGain();d.frequency.value=13,m.gain.setValueAtTime(o*.13,n),m.gain.exponentialRampToValueAtTime(1,n+.4),d.connect(m),m.connect(u.frequency),d.start(n),d.stop(n+.45);break}case"tuba":{h=this.env(n,.012,.34*s,.3,c);let u=this.filt("lowpass",620,1,h);this.osc("sawtooth",o/2,n,.3,u),this.osc("sine",o/2,n,.3,h);break}case"flute":{let u=Math.max(.12,r*Xn);h=l.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.17*s,n+.035),h.gain.setValueAtTime(.17*s,n+u*.7),h.gain.exponentialRampToValueAtTime(8e-4,n+u+.09),h.connect(c),this.osc("sine",o,n,u+.08,h);let d=l.createGain();d.gain.value=.22,d.connect(h),this.osc("triangle",o*2,n,u+.08,d);break}case"ooh":{let u=r*Xn;for(let d of[0,-5]){h=l.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.13*s,n+.07),h.gain.setValueAtTime(.12*s,n+u*.6),h.gain.exponentialRampToValueAtTime(8e-4,n+u+.15),h.connect(c);let m=this.filt("bandpass",520,3,h),f=this.filt("bandpass",1050,5,h),x=Bu(e+(d?-5:0));for(let p of[.997,1.004])this.osc("sawtooth",x*p,n,u+.15,m).connect(f)}break}case"uke":for(let[u,d]of[0,4,7].entries()){let m=l.createBufferSource();m.buffer=this.pluckB,m.playbackRate.value=Bu(e+(d===4&&this.minor?3:d))/this.pluckF,h=this.env(n+u*.012,.001,.17*s,.4,c),m.connect(h),m.start(n+u*.012,0,.5)}break;case"pluck":{let u=l.createBufferSource();u.buffer=this.pluckB,u.playbackRate.value=o/this.pluckF,h=this.env(n,.001,.24*s,.45,c),u.connect(h),u.start(n,0,.55);break}case"reed":{let u=r*Xn;h=this.env(n,.012,.15*s,u+.06,c);let d=this.filt("lowpass",1500,2,h);this.osc("square",o,n,u+.06,d);break}case"brass":{let u=r*Xn*.92;h=l.createGain(),h.gain.setValueAtTime(1e-4,n),h.gain.linearRampToValueAtTime(.105*s,n+.025),h.gain.setValueAtTime(.085*s,n+Math.max(.04,u*.75)),h.gain.exponentialRampToValueAtTime(8e-4,n+u+.07),h.connect(c);let d=this.filt("lowpass",900,.8,h);d.frequency.setValueAtTime(700,n),d.frequency.linearRampToValueAtTime(2900,n+.045),d.frequency.linearRampToValueAtTime(1700,n+u);for(let m of[.996,1.004])this.osc("sawtooth",o*m,n,u+.06,d);break}case"bass":{h=this.env(n,.006,.36*s,r*Xn+.05,c),this.osc("triangle",o,n,r*Xn+.05,h);break}}}kick(t,e=1){let n=this.env(t,.002,.6*e,.2,this.music);this.osc("sine",130,t,.2,n,46,.09)}snare(t,e=1){this.noise(t,.11,.22*e,"highpass",1600,.7);let n=this.env(t,.001,.16*e,.07,this.music);this.osc("triangle",210,t,.07,n,150)}hat(t,e=1,n=.035){this.noise(t,n,.1*e,"highpass",7500,.7)}crash(t,e=1){this.noise(t,1.05,.2*e,"highpass",4200,.5)}clap(t,e=1){for(let n of[0,.011,.024])this.noise(t+n,.07,.16*e,"bandpass",1500,1.2)}tone(t,e){return Jp[(t%8+8)%8][1][(e%3+3)%3]+12*Math.floor(e/3)}step(t,e){if(this.night){let d=(t%32+32)%32,m=Math.floor((t%128+128)%128/16);t%4===0&&this.note("glock",this.tone(m,[0,2,4,2,3,2,1,2][d/4]),e,.5,.8),t%16===0&&this.note("bell",this.tone(m,0)-12,e,.4,1.4);return}let n=(t%128+128)%128,s=n/16|0,r=n%16,a=r%4===0,o=n/4|0,l=this.level,[c,h]=Jp[s],u=this.party;if(this.minor=s===4,a){let d=this.env(e,.001,.1,.05,this.music);this.osc("triangle",r%8?640:860,e,.05,d,420)}if(a){let d=this.line[o%8];if(d){let[m,f]=zu[d],x=u?.85:1.15;for(let[p,g,v]of f){let S=this.tone(s,g);m==="tuba"&&(S-=12),m==="glock"&&(S-=0),m==="uke"&&(S=c+24),this.note(m,S,e+p*Xn,x,v||.5)}}}if(l>=1&&r%8===0&&this.kick(e,.85),l>=2&&(r%8===4&&this.snare(e,.75),r>=12&&s%2&&l>=3&&this.snare(e,.22+(r-12)*.07)),l>=3&&r%8===0&&this.note("bass",c+(r===8?7:0)-(r===8&&c>41?12:0)+0,e,.9,.7),l>=4&&r%4===2)for(let d of h)this.note("pluck",d,e,.34);if(l>=5&&this.hat(e,r%4===2?1:.45),l>=6&&r%2===0&&this.note("glock",this.tone(s,[0,1,2,3,4,3,2,1][r/2]),e,.32),l>=7&&r%8===4&&this.clap(e,.6),t%2===0){let d=n/4;for(let[m,f,x]of gv)m===d&&(u?(this.note("brass",f,e,1,x),this.note("bell",f+12,e,.42,x),u>1&&this.note("brass",this.harm(f,h),e,.6,x)):l>=5&&this.note("flute",f,e,.5,x))}u&&(n===0&&this.crash(e,.8),u>1&&n===64&&this.crash(e,.5),(r===14||r===15)&&this.snare(e,.3),r%8===4&&this.clap(e,.7),u>1&&a&&this.kick(e,.5))}harm(t,e){let n=t-4;for(let s of[0,12,24])for(let r of e)r+s<t-2&&r+s>=t-9&&(n=r+s);return n}get now(){return this.ctx.currentTime+.005}get bar(){return Math.floor(this.beat/4)}sfx(t,e=0,n=0){if(this.log&&this.log.push(t),!this.running)return;let s=this.now,r=this.fx,a=this;switch(t){case"pick":{a.combo=s-a.comboT<.9?a.combo+1:0,a.comboT=s,a.note("glock",a.tone(a.bar,a.combo%9),s,1.15,.4,r);let o=a.env(s,.001,.12,.05,r);a.osc("sine",500,s,.05,o,1300);break}case"drop":{let o=a.env(s,.002,.12,.08,r);a.osc("sine",520+e*60,s,.08,o,260);break}case"pop":{let o=a.env(s,.001,.28,.09,r);a.osc("sine",320,s,.09,o,980),a.noise(s,.03,.1,"bandpass",2400,1,r);break}case"boing":{a.note("boing",a.tone(a.bar,1+e),s,1.1,.5,r);break}case"join":{a.note("bell",a.tone(a.bar,3),s,1,.4,r),a.note("bell",a.tone(a.bar,4),s+.08,1,.4,r),a.note("bell",a.tone(a.bar,5),s+.16,1.1,.4,r),a.note("glock",a.tone(a.bar,6),s+.24,1,.4,r);break}case"voice":{let[o,l]=zu[e]||zu.cake;for(let[c,h,u]of l){let d=a.tone(a.bar,h);o==="tuba"&&(d-=12),o==="uke"&&(d=60),a.note(o,d,s+c*.3,1.5,u||.5,r)}break}case"munch":{a.noise(s,.05,.2,"bandpass",900+e*160,1.6,r,500);let o=a.env(s,.002,.2,.07,r);a.osc("sine",300+e*40,s,.07,o,190);break}case"note":{a.note("bell",a.tone(a.bar,2+e),s,1.6,.5,r),a.note("glock",a.tone(a.bar,2+e),s,.7,.5,r);break}case"giggle":{let o=420+e*38;for(let l=0;l<4;l++){let c=s+l*.095,h=a.env(c,.012,.2,.065,r),u=a.filt("bandpass",950,4,h),d=a.filt("bandpass",2600,6,h);a.osc("sawtooth",o*(1.16-l*.05),c,.075,u,o*(1.02-l*.05)).connect(d)}break}case"magic":{for(let o=0;o<10;o++)a.note("glock",a.tone(a.bar,o),s+o*.035,.55,.4,r);a.noise(s,.5,.05,"bandpass",3e3,2,r,9e3);break}case"burst":{a.noise(s,.16,.24,"lowpass",1400,.7,r,300);for(let o=0;o<6;o++)a.note("marimba",a.tone(a.bar,o),s+o*.03,.5,.3,r);break}case"knock":{for(let o of[0,.13]){let l=a.env(s+o,.001,.5,.09,r);a.osc("triangle",190-e*0,s+o,.09,l,110),a.noise(s+o,.03,.2,"lowpass",1100,1,r)}break}case"inside":{for(let o of[0,.17,.34]){let l=a.env(s+o,.002,.2,.08,r);a.osc("sine",150,s+o,.08,l,95)}break}case"door":{let o=a.env(s,.08,.1,.7,r),l=a.filt("bandpass",700,3,o);a.osc("sawtooth",90,s,.75,l,210);for(let c=0;c<14;c++)a.note(c%2?"glock":"bell",a.tone(a.bar,c%12),s+.15+c*.045,.8,.4,r);a.crash(s+.3,1);break}case"whoosh":{a.noise(s,.32,.12,"bandpass",500,1.2,r,2600);break}case"splat":{let o=a.env(s,.002,.3,.13,r);a.osc("sine",380,s,.13,o,130),a.noise(s,.07,.16,"lowpass",1500,1,r),a.note("marimba",a.tone(a.bar,e%9),s,.9,.3,r);break}case"boom":{let o=a.env(s,.003,.42,.4,r);a.osc("sine",120,s,.4,o,38),a.noise(s,.45,.14,"lowpass",1800,.6,r,260);for(let l=0;l<5;l++)a.note("glock",a.tone(a.bar,4+l),s+.1+l*.06,.35,.3,r);break}case"blow":{a.noise(s,.3,.22,"bandpass",1500,.7,r,500),a.note("bell",a.tone(a.bar,3+e),s+.16,1.4,.5,r),a.note("bell",a.tone(a.bar,5+e),s+.26,1.4,.5,r);break}case"neigh":{let o=a.env(s,.03,.16,.55,r),l=a.filt("bandpass",1700,1.5,o),c=a.osc("sawtooth",900,s,.58,l,520),h=a.ctx.createOscillator(),u=a.ctx.createGain();h.frequency.value=15,u.gain.value=110,h.connect(u),u.connect(c.frequency),h.start(s),h.stop(s+.6);break}case"cheer":{for(let o=0;o<26;o++)a.noise(s+Math.random()*1.3,.05,.07*(1-o/40),"bandpass",1e3+Math.random()*1200,1.4,r);for(let o=0;o<5;o++){let l=330+o*70,c=s+o*.03,h=a.env(c,.07,.07,.55,r),u=a.filt("bandpass",1e3,3,h);a.osc("sawtooth",l,c,.6,u,l*1.5,.2)}break}case"fan":{[[0,67],[.25,67],[.5,72],[.5,64],[1,76],[1,67],[1.5,79],[1.5,72]].forEach(([o,l])=>a.note("brass",l,s+o*Xn,1.5,.5,r)),a.crash(s+1.5*Xn,1);break}case"plank":{a.note("marimba",a.tone(a.bar,[0,2,4,3,5,4,2,1][(e%8+8)%8]),s,1.2,.3,r);break}case"lamp":{a.note("bell",a.tone(a.bar,Math.max(0,8-e)),s,.9,.8,r);let o=a.env(s,.001,.12,.05,r);a.osc("sine",700,s,.05,o,380);break}case"splash":{a.noise(s,.22,.16,"lowpass",1500,.8,r,420);let o=a.env(s,.004,.2,.16,r);a.osc("sine",260,s,.16,o,620);break}case"land":{let o=a.env(s,.001,.12,.06,r);a.osc("sine",200,s,.06,o,90);break}case"moon":{[9,7,5,7,4,2,0].forEach((o,l)=>{a.note("glock",a.tone(a.bar,o),s+l*.26,.8,.7,r),l%2===0&&a.note("bell",a.tone(a.bar,o)-12,s+l*.26,.7,.9,r)});break}}}};var js=class{constructor(t){Object.assign(this,{rig:t,key:t.key,kind:t.kind,st:"off",x:0,y:0,z:0,tx:0,tz:0,yaw:0,tyaw:.5,jy:0,jv:0,sq:0,sqv:0,spin:0,ty:0,tv:0,tr:0,blink:B(1,4),happy:0,sing:0,arm:0,armT:0,act:null,press:0,scale:1,tscale:1,swing:0,sv:0,off:B(0,1),popT:0,slot:-1,ground:0,phase:B(rt)})}get h(){return this.rig.h*this.scale}jump(t=5,e=0){this.jy>.5||(this.jv=Math.max(this.jv,t),this.jy<=0&&(this.jy=.001,this.sqv+=1.6),e&&(this.spin+=e),this.tv=Math.max(this.tv,t*.55),this.happy=Math.max(this.happy,.5))}squash(t){this.sqv-=t}do(t,e=1){this.act||(this.act={type:t,t:0,d:e})}update(t,e,n,s,r){let a=this.rig,o=(e%1+1)%1,l=Math.floor(e),c=this.st==="hold"||this.st==="arc",h=0,u=0,d=0,m=0,f=0,x=0,p=0,g=0,v=0;if(!c){if(n===0)h=Math.abs(Math.sin(o*rt))*.07,d=Math.sin(e*Math.PI)*.075,u=-Math.cos(o*rt*2)*.018,f=.12+Math.sin(e*Math.PI)*.1;else{let R=[0,.2,.27,.32,.4][n];if(o<.2)u=-Math.sin(o/.2*Math.PI)*.13;else{let L=(o-.2)/.8;h=R*4*L*(1-L),u=.055*Math.sin(L*Math.PI)}let D=r*.2*.5;m=o<.2?dt(D,-D,o/.2):dt(-D,D,ze(0,1,(o-.2)/(1-.2))),m*=s,d=n>1?Math.sin(e*Math.PI)*.09:Math.sin(e*Math.PI)*.045,f=n===1?.25+h:n===2?l%2?.3:.75:n===3?l%4===3?1:.55:l%4<2?.95:.45}a.pogo&&(h*=1.35)}if((this.jv||this.jy>0)&&(this.jv-=21*t,this.jy+=this.jv*t,this.jy<=0&&(this.sqv-=ht(-this.jv*.42,0,3.2),this.jy=0,this.jv=0,this.landed=!0)),this.sqv+=(-this.sq*210-this.sqv*13)*t,this.sq=ht(this.sq+this.sqv*t,-.42,.42),this.press=ie(this.press,this.held?1:0,16,t),this.act){let M=this.act;M.t+=t/M.d;let R=M.t,D=Math.sin(ht(R)*Math.PI),L=ze(0,1,R);M.type==="roll"?x=-L*rt:M.type==="flip"?(v=0,x=L*rt):M.type==="top"?v=L*rt*3:M.type==="tall"?(p=Math.sin(R*Math.PI)*.42+Math.sin(R*30)*.03*(1-R),v=L*rt):M.type==="wobble"?(g=Math.sin(R*34)*.24*(1-R),p=Math.sin(R*26)*.13*(1-R)):M.type==="puff"&&(p=-0,this.puff=D*.28),f=1,R>=1&&(this.act=null,this.puff=0)}let S=this.spin*(1-Math.exp(-7*t));this.spin-=S,this.spun=(this.spun||0)+S,this.spin<.01&&(this.spin=0,this.spun=0),this.yaw=ie(this.yaw,this.tyaw,7,t),this.scale=ie(this.scale,this.tscale,6,t);let b=this.sq+u+p-this.press*.24,P=Math.max(.35,1+b),C=Math.max(.5,1-b*.55)*(1+(this.puff||0)),y=a.root;if(y.position.set(this.x+m*this.scale,this.y+this.ground+(h+this.jy)*this.scale,this.z),y.rotation.set(0,this.yaw+(this.spun||0)+v,0),y.scale.setScalar(this.scale),a.sq.scale.set(C,P,C),this.sv+=(-this.swing*90-this.sv*7)*t,this.swing+=this.sv*t,a.sq.rotation.z=d+g+this.swing,a.sq.rotation.x=0,a.sq.position.set(0,0,0),x){let M=a.h*.45;this.act&&this.act.type==="roll"?(a.sq.rotation.z=x,a.sq.position.set(-Math.sin(-x)*M*1,M-Math.cos(x)*M,0),a.sq.position.x=Math.sin(x)*M):(a.sq.rotation.x=-x,a.sq.position.set(0,M-Math.cos(x)*M,Math.sin(x)*M))}if(a.top&&(this.tv-=17*t,this.ty+=this.tv*t,this.ty<0&&(this.ty=0,this.tv=this.tv<-1.4?-this.tv*.36:0),this.tr=this.ty>.02?this.tr+t*7:ie(this.tr%rt,0,12,t),a.top.position.y=a.topY+this.ty,a.top.rotation.y=this.tr,a.top.rotation.z=Math.sin(this.tr)*Math.min(.5,this.ty)),a.aL){this.sing=Math.max(0,this.sing-t);let M=c||this.sing>0||this.jy>.25?1:Math.max(f,this.armT);this.arm=ie(this.arm,M,14,t);let R=this.wave||c?Math.sin(e*rt*1.5)*.28:0,D=this.arm;a.aL.rotation.z=-(.42+2.05*D+R),a.wand||(a.aR.rotation.z=.42+2.05*D-R);let L=n===0?Math.sin(e*Math.PI*2)*.5*s:0;a.aL.rotation.x=-L,a.wand||(a.aR.rotation.x=L)}for(let M=0;M<a.feet.length;M++){let R=a.feet[M],D=M?1:-1,L=h+this.jy,U=0,k=0;if(c)U=-.02,k=Math.sin(e*rt*2+M*Math.PI)*.12;else if(n===0){let q=Math.sin(o*rt+(M?Math.PI:0));U=Math.max(0,q)*.1,k=Math.cos(o*rt+(M?Math.PI:0))*.1*s}else k=L>.03?D*Math.sin(o*Math.PI)*.09:0,U=-Math.min(.05,L*.2);R.position.set(R.userData.x*(1+this.press*.25),.13+U*1,.04+k),R.rotation.x=-k*2}if(x)for(let M of a.feet)M.visible=!1;else for(let M of a.feet)M.visible=!0;this.happy=Math.max(0,this.happy-t),this.blink-=t;let E=this.happy>0||this.press>.3||!!this.act;a.eyes.visible=!E,a.happy.visible=E,a.eyes.scale.y=this.blink<.12?Math.max(.08,Math.abs(this.blink-.06)/.06):1,this.blink<0&&(this.blink=B(1.8,5));let w=this.sing>0||E||c;a.open.visible=w,a.key!=="pony"&&(a.smile.visible=!w)}};var xv=.27,jp=.5,Kp="#3b1622",Ti=new ln,_v=new Ot;function ku(i,t){for(let e of[-1,1])i.add(nt(.085,.05,.1,8,5),"#e6dcdc",{at:[e*.1,.045,.05],rough:.5}),i.add(nt(.052,.07,.052,7,5),"#ffffff",{at:[e*t,.24,.03],rot:[0,0,-e*.7],rough:.45});return i}function yv(){let i=ku(new ct().add(ue([[0,.03],[.2,.03],[.245,.09],[.215,.28],[.13,.44],[0,.5]],16,2),"#ffffff",{rough:.5,glow:.1}),.25);for(let s=0;s<9;s++){let r=s*2.4+2.2,a=.16+s%4*.08,o=dt(.24,.13,ht((a-.1)/.36));Math.cos(r)>.55||i.add(nt(.018,.018,.018,5,3),"#ffffff",{at:[Math.sin(r)*o,a,Math.cos(r)*o],glow:.5})}let t=ku(new ct().add(ue([[0,.03],[.17,.03],[.235,.08],[.232,.34],[.18,.42],[0,.43]],16,2),"#fffaf4",{rough:.8,glow:.1}),.26),e=[];for(let s=0;s<16;s++){let r=1-(s+.5)/8,a=s*2.39996,o=Math.sqrt(1-r*r);e.push([Math.cos(a)*o,r,Math.sin(a)*o])}let n=ku(new ct().add(Xe(20,13,(s,r)=>{let a=s*rt,o=r*Math.PI,l=[Math.sin(o)*Math.sin(a),Math.cos(o),Math.sin(o)*Math.cos(a)],c=0;for(let u of e)c=Math.max(c,l[0]*u[0]+l[1]*u[1]+l[2]*u[2]);let h=.2*(1+.24*ze(.86,1,c)*(1-.85*ze(.6,.95,l[2])));return[l[0]*h,.265+l[1]*h,l[2]*h*.98]},!0),"#ffffff",{rough:.35,glow:.1}),.24);return[i,t,n].map(s=>s.build())}function vv(){let i=()=>{let n=new ct;for(let s of[-1,1])n.add(nt(.036,.022,.012,8,4),"#ff7d9b",{at:[s*.15,.2,.185],rot:[0,s*.7,0],rough:.9,glow:.16});return n},t=i(),e=i();for(let n of[-1,1])t.add(nt(.03,.043,.02,8,6),Kp,{at:[n*.082,.262,.213],rough:.16}),t.add(nt(.011,.013,.008,6,4),"#ffffff",{at:[n*.082+.008,.279,.231],glow:.9}),e.add(Vt(s=>[n*.082+(s-.5)*.075,.25+(1-(2*s-1)**2)*.032,.224],6,.0095,5),Kp,{rough:.3});return t.add(Vt(n=>[(n-.5)*.07,.205-(1-(2*n-1)**2)*.02,.236],6,.008,5),"#7a2438",{rough:.3}),e.add(nt(.03,.032,.012,10,6),"#8f1f3c",{at:[0,.195,.23],rough:.5}),e.add(nt(.019,.012,.008,8,4),"#ff7f98",{at:[0,.178,.239],rough:.5}),[t.build(),e.build()]}var Mv=()=>{let i=new ct().add(ni(.3,.1,22,8),(e,n,s)=>s>-.01?"#ff9cc6":"#eab16a",{rot:[-Math.PI/2,0,0],rough:.3}),t=["#fff07a","#7fdcff","#ffffff","#c9a2ff"];for(let e=0;e<12;e++){let n=e/12*rt;i.add(nt(.03,.012,.012,5,3),t[e%4],{at:[Math.sin(n)*.3,.1,Math.cos(n)*.3],rot:[0,n*3,0]})}return i.build()},Sv=i=>{let t=0,e=.5;for(;i;)t+=e*(i&1),i>>=1,e/=2;return t};function tm(i,t,e,n){let s=n?[1.42,1.92,2.42,-1.55,-2.05]:[1.42,1.92,2.42],r=i%s.length;return[dt(t,e,Sv(i+1)),s[r]+Math.sin(i*7.3)*.07]}function em(i,t,e){let n=[];for(let a=0;a<30;a++)for(let o=0;o<34;o++){let l=(o-17+a%2*.5)*.58,c=-5.6+a*.5;Math.hypot(l,c)>8.9||c>6.45||((l-.3)/6.75)**2+((c-.9)/4.75)**2<1||Math.abs(l)<2.1&&c<0||e.some(h=>Math.hypot(l-h[0],c-h[1])<h[2])||n.push([l+t,c,1e9])}let s=[],r=n.length?n[0]:[t,6,0];for(;s.length<i&&n.length;){s.push(r);let a=0,o=0;for(let l=0;l<n.length;l++){let c=n[l];c[2]=Math.min(c[2],(c[0]-r[0])**2+(c[1]-r[1])**2),c[2]>a&&(a=c[2],o=l)}if(r=n[o],a<.01)break}return s}var $p=.62,tr=104,Vu=52,bv=-36,wv=-16,Nc=class{constructor(t){this.max=t,this.list=[],this.spots=null,this.spread=!0,this.point=[0,0],this.pairs=0,this.head=new Int16Array(tr*Vu),this.next=new Int16Array(t),this.t=0;let e=(n,s,r)=>{let a=new vn(n,Pe,s);return a.castShadow=r,a.receiveShadow=!1,a.frustumCulled=!1,a.count=0,a.instanceMatrix.setUsage(ls),a};this.body=yv().map(n=>{let s=e(n,t,!0);return s.setColorAt(0,_v.set("#fff")),s}),this.face=vv().map(n=>e(n,t,!1)),this.ring=e(Mv(),t+4,!1),this.rings=0,this.meshes=[...this.body,...this.face,this.ring]}get n(){return this.list.length}add(t,e,n,s,r){if(this.list.length>=this.max)return null;let a=this.list.length,o={i:a,s:a%3,x:t,y:e,z:n,vx:0,vz:0,tx:t,tz:n,jy:0,jv:0,sq:0,sv:0,yaw:0,spin:0,joy:0,blink:B(1,4),ph:B(.16),sc:B(.92,1.12),c:new Ot(s),a:null,vis:!0,wet:0};return r&&this.arc(o,r),this.list.push(o),o}arc(t,e){t.a={t:-(e.delay||0),d:e.d||.9,fx:t.x,fy:t.y,fz:t.z,tx:e.x,ty:e.y||0,tz:e.z,h:e.h||2.2,done:e.done,live:e.live},e.delay&&(t.vis=!e.hideFirst)}jump(t,e=4){t.a||t.jy>.4||(t.jv=Math.max(t.jv,e),t.jy=Math.max(t.jy,.001),t.joy=Math.max(t.joy,.9),t.sv+=1.2)}clear(){this.list.length=0,this.spots=null}settle(t){this.spots=t;let e=t.map((n,s)=>s);for(let n of this.list){let s=1e9,r=0;for(let o=0;o<e.length;o++){let l=t[e[o]],c=(l[0]-n.x)**2+(l[1]-n.z)**2;c<s&&(s=c,r=o)}let a=t[e.length?e.splice(r,1)[0]:0];n.tx=a[0],n.tz=a[1]}}step(t,e,n){let s=this.list,r=s.length,a=this.head,o=this.next;this.t+=t,this.pairs=0;for(let l of s){if(l.a){let v=l.a;if(v.t+=t,v.t>0){l.vis=!0;let S=ht(v.t/v.d);v.live&&(v.tx=l.tx,v.tz=l.tz),l.x=dt(v.fx,v.tx,S),l.z=dt(v.fz,v.tz,S),l.y=dt(v.fy,v.ty,S)+Math.sin(S*Math.PI)*v.h,l.spin=Math.sin(S*rt)*.8*(l.i%2?1:-1),l.joy=.5,S>=1&&(l.a=null,l.spin=0,l.y=v.ty,l.sv-=3,l.vx=l.vz=0,v.done&&v.done(l))}continue}if(l.home)continue;let c=this.spread?l.tx:this.point[0],h=this.spread?l.tz:this.point[1],u=c-l.x,d=h-l.z,m=Math.hypot(u,d),f=Math.min(m*4.2,n.speed),x=1-Math.exp(-9*t),p=m>.01?u/m:0,g=m>.01?d/m:0;l.vx+=(p*f-l.vx)*x,l.vz+=(g*f-l.vz)*x,l.x+=l.vx*t,l.z+=l.vz*t,l.go=m>.7}for(let l=0;l<2;l++){a.fill(-1);for(let c=0;c<r;c++){let h=s[c];if(h.off=h.a||h.home,h.off)continue;let u=ht((h.x-bv)/$p|0,0,tr-1)+tr*ht((h.z-wv)/$p|0,0,Vu-1);h.cell=u,o[c]=a[u],a[u]=c}for(let c=0;c<r;c++){let h=s[c];if(h.off)continue;let u=h.cell%tr,d=h.cell/tr|0;for(let m=Math.max(0,d-1);m<=Math.min(Vu-1,d+1);m++)for(let f=Math.max(0,u-1);f<=Math.min(tr-1,u+1);f++)for(let x=a[m*tr+f];x>=0;x=o[x]){if(x<=c)continue;this.pairs++;let p=s[x],g=p.x-h.x,v=p.z-h.z,S=g*g+v*v;if(S>=.2916)continue;S<1e-6&&(g=Math.sin(c*12.9+x)*.01,v=Math.cos(c*7.7+x)*.01,S=g*g+v*v);let b=Math.sqrt(S),P=(.54-b)*.3/b;h.x-=g*P,h.z-=v*P,p.x+=g*P,p.z+=v*P}for(let m of n.blocks){let f=h.x-m[0],x=h.z-m[1],p=m[2]+xv,g=f*f+x*x;if(g<p*p){let v=Math.sqrt(g)||.01,S=(p-v)/v*.5;h.x+=f*S,h.z+=x*S}}}}for(let l of s){(l.jv||l.jy>0)&&(l.jv-=20*t,l.jy+=l.jv*t,l.jy<=0&&(l.sv-=ht(-l.jv*.4,0,2.6),l.jy=0,l.jv=0)),l.sv+=(-l.sq*210-l.sv*13)*t,l.sq=ht(l.sq+l.sv*t,-.4,.4),l.joy=Math.max(0,l.joy-t),l.blink-=t,l.blink<0&&(l.blink=B(1.6,5));let c=!l.a&&!l.home&&n.wet?n.wet(l.x,l.z):0;l.wet=ie(l.wet,c,9,t),l.yaw=ie(l.yaw,l.go&&!l.a&&Math.abs(l.vx)+Math.abs(l.vz)>1.6?Math.atan2(l.vx,l.vz)*.55:n.face(l),6,t)}}float(t,e,n,s,r=0){this.rings>=this.max+4||(Ti.position.set(t,e,n),Ti.rotation.set(Math.sin(this.t*2+t)*.06,0,Math.sin(this.t*1.7+n)*.06),Ti.scale.set(s*(1+r),s,s*(1+r)),Ti.updateMatrix(),this.ring.setMatrixAt(this.rings++,Ti.matrix))}draw(t,e){let n=[0,0,0],s=[0,0],r=.92;for(let a of this.list){if(!a.vis)continue;let o=((t+a.ph)%1+1)%1,l=o<.2,c=l?0:(o-.2)/.8,h=1-a.wet,u=a.a||a.home?0:e*4*c*(1-c)*h,d=a.a?.12:l?-Math.sin(o/.2*Math.PI)*.13:.05*Math.sin(c*Math.PI),m=a.sc*r*(a.size??1),f=Math.max(.4,1+a.sq+d*h),x=1-(f-1)*.5,p=a.wet*(.07+Math.sin(this.t*2.4+a.i)*.035);Ti.position.set(a.x,a.y+u+a.jy+p,a.z),Ti.rotation.set(0,a.yaw+a.spin,Math.sin(t*Math.PI+a.ph*9)*.09*(a.home?.5:1)),Ti.scale.set(m*x,m*f,m*x),Ti.updateMatrix();let g=this.body[a.s];g.setMatrixAt(n[a.s],Ti.matrix),g.setColorAt(n[a.s]++,a.c);let v=a.joy>0||a.blink<.13||a.asleep?1:0;this.face[v].setMatrixAt(s[v]++,Ti.matrix),a.wet>.05&&a.jy<.3&&this.float(a.x,.1+p,a.z,.55+.45*a.wet)}this.body.forEach((a,o)=>{a.count=n[o],a.visible=n[o]>0,n[o]&&(a.instanceMatrix.needsUpdate=!0,a.instanceColor.needsUpdate=!0)}),this.face.forEach((a,o)=>{a.count=s[o],a.visible=s[o]>0,s[o]&&(a.instanceMatrix.needsUpdate=!0)}),this.ring.count=this.rings,this.ring.visible=this.rings>0,this.rings&&(this.ring.instanceMatrix.needsUpdate=!0)}};var er="#fff7ec",Uc="#ffc62e",nm=(i,t,e)=>{let n=new ct;n.add(Te(t+.5,.3,e+.5,.13,3),(s,r)=>Xt("#c98a48","#eebf7f",ht(r*3+.5)),{at:[0,.13,.1],rough:.85}),n.add(Te(t,.3,e,.12,3),"#fff1de",{at:[0,.36,.05],rough:.7});for(let s=0;s<9;s++)n.add(nt(.07,.05,.05,8,5),Pn[s*2%7],{at:[(s-4)*t/9,.3,e/2+.07],rough:.3});i.add(n.mesh())},im=.5,Tv=[["#ff9dc0","#ffd3e2",5],["#8fd3f7","#d3efff",2],["#c3a4f4","#e6d8ff",4]];function sm(i){let[t,e,n]=Tv[i%3],s=new xe,r=new xe,a=new ct,o=_n(31+i);s.add(r);let l=(x,p)=>Xt("#dd9a4e","#f7cd8c",ht(p*.45+.5)),c=.9,h=.85,u=new En;u.moveTo(-1.2,0),u.lineTo(-1.2,1.55),u.lineTo(0,2.55),u.lineTo(1.2,1.55),u.lineTo(1.2,0),u.lineTo(.42,0),u.lineTo(.42,.78),u.absarc(0,.78,.42,0,Math.PI,!1),u.lineTo(-.42,0),u.closePath(),a.add(zn(u,.16,.06,14,3),l,{at:[0,.06,h-.1],rough:.85}),a.add(Te(2.4,1.6,1.5,.1,2),l,{at:[0,.82,-.05],scale:[1,1,.62],rough:.85}),a.add(Te(.95,1.3,.06,.02,1),"#ffeab0",{at:[0,.68,h-.24],glow:.7}),a.add(Te(.2,.2,.03,.01,1),t,{at:[0,.95,h-.19],glow:.3});for(let x of[-1,1]){a.add(Te(1.98,.2,2.05,.09,3),(p,g,v)=>Xt(t,e,ht(g*3+.2)),{at:[x*.74,2.2,0],rot:[0,0,-x*.695],rough:.35});for(let p=0;p<7;p++){let g=(p+.5)/7,v=x*g*1.46,S=2.83-g*1.24,b=.1+o()*.16;a.add(Vt(P=>[0,-b*P,0],2,.085,8),er,{at:[v,S-.02,1.05],rough:.4})}for(let p=0;p<9;p++){let g=.2+o()*1.5,v=-.8+o()*1.6,S=x*(g*.768-.02),b=2.95-g*.64;a.add(nt(.075,.055,.075,8,5),Pn[(p*3+i)%7],{at:[S,b-.06,v],rough:.3})}a.add(ni(.24,.055,20,6),er,{at:[x*.8,1.02,h+.06],rough:.5}),a.add(nt(.21,.21,.03,16,6),"#ffd95e",{at:[x*.8,1.02,h+.04],glow:.7,rough:.3}),a.add(Te(.045,.42,.03,.012,1),er,{at:[x*.8,1.02,h+.075]}),a.add(Te(.42,.045,.03,.012,1),er,{at:[x*.8,1.02,h+.075]});for(let p=0;p<4;p++)a.add(nt(.1,.09,.1,9,6),er,{at:[x*(.56+p*.21),.1,h+.08],rough:.5});a.add(Vt(p=>[x*.56,.1+p*.62,h+.08],1,.05,7),er,{rough:.4})}for(let x=0;x<=8;x++){let p=x/8*Math.PI;a.add(nt(.075,.075,.07,8,6),er,{at:[Math.cos(p)*.53,.84+Math.sin(p)*.53,h+.08],rough:.45})}a.add(n===5?cn(.36,.25):ii(.22,.4,.58),n===5?"#ff5f8f":Uc,{at:[0,1.93,h+.1],rough:.2,glow:.1}),a.add(Vt(x=>[.92,2.1+x*.85,-.3],1,.13,12),"#fffaf4",{rough:.2}),a.add(Vt(x=>{let p=x*rt*2.5;return[.92+Math.cos(p)*.115,2.12+x*.8,-.3+Math.sin(p)*.115]},34,.04,5),"#ff6f8f",{rough:.2}),r.add(a.mesh());let d=new En;d.moveTo(0,0),d.lineTo(0,.78),d.absarc(.4,.78,.4,Math.PI,0,!0),d.lineTo(.8,0),d.closePath();let m=new ct().add(zn(d,.07,.025,12,2),(x,p)=>Xt("#7a3d1f","#a9633a",ht(p*.8)),{rough:.3});m.add(cn(.34,.25),t,{at:[.4,.82,.08],rough:.2,glow:.1}),m.add(nt(.05,.05,.05,10,7),Uc,{at:[.68,.5,.08],rough:.2,glow:.15});let f=new xe;return f.add(m.mesh()),f.position.set(-.4,.08,h+.06),r.add(f),r.position.y=im,nm(s,2.9,2.5),{type:"house",kind:n,color:Is[n],root:s,sq:r,door:f,r:1.45,h:2.9,open:0,openT:0,rattle:0,s:0,sv:0}}var Xr=i=>i===5||i===0?1:i===1?2:0;function Av(){let i=(a,o="#ffffff")=>a.add(ue([[0,.07],[.03,.05],[.055,0],[0,.01]],9,1),o,{at:[0,-.02,0],rough:.3}),t={rough:.12,glow:.1},e=(a,o,l,c)=>a.add(nt(.05,.085,.02,8,5),"#ffffff",{at:[o,l,c],rot:[-.35,-.5,.35],glow:.8}),n=i(new ct().add(ue([[0,.03],[.12,.1],[.3,.36],[.33,.56],[.24,.78],[.1,.87],[0,.88]],20,3),"#ffffff",t));e(n,-.15,.66,.25);let s=i(new ct().add(cn(.72,.3),"#ffffff",{at:[0,.43,0],...t}));e(s,-.17,.62,.2);let r=i(new ct().add(zn(Rc(.36,.6),.14,.11,3,4),"#ffffff",{at:[0,.42,0],...t}));return e(r,-.1,.5,.19),[n,s,r].map(a=>a.build())}var Ev=new z(0,1,0),Gu=new z,Rv=new Vn,kn=new ln,Cv=new Ot,Fc=class{constructor(t){let e=n=>{let s=new vn(n,Pe,t);return s.frustumCulled=!1,s.count=0,s.instanceMatrix.setUsage(ls),s};this.max=t,this.list=[],this.m=Av().map(e),this.m.forEach(n=>{n.castShadow=!0,n.setColorAt(0,Cv.set("#fff"))}),this.str=e(new ct().add(Vt(n=>[0,n,0],1,.013,4),"#fff3e6",{rough:.6}).build()),this.meshes=[...this.m,this.str]}draw(t){let e=[0,0,0],n=0;for(let s of this.list){let r=Xr(s.k),a=e[r]++;kn.position.set(s.x,s.y,s.z),kn.rotation.set(0,Math.sin(t*.8+s.ph)*.35,ht(-s.vx*.09,-.4,.4)+Math.sin(t*1.6+s.ph)*.05),kn.scale.set(s.sc*(1+s.sq*.4),s.sc*(1-s.sq*.5),s.sc*(1+s.sq*.4)),kn.updateMatrix(),this.m[r].setMatrixAt(a,kn.matrix),this.m[r].setColorAt(a,s.c),Gu.set(s.x-s.hx,s.y-s.hy,s.z-s.hz);let o=Math.max(.05,Gu.length());kn.position.set(s.hx,s.hy,s.hz),kn.quaternion.copy(Rv.setFromUnitVectors(Ev,Gu.multiplyScalar(1/o))),kn.scale.set(s.sc,o,s.sc),kn.updateMatrix(),this.str.setMatrixAt(n++,kn.matrix)}this.m.forEach((s,r)=>{s.count=e[r],s.visible=e[r]>0,e[r]&&(s.instanceMatrix.needsUpdate=!0,s.instanceColor.needsUpdate=!0)}),this.str.count=n,this.str.visible=n>0,n&&(this.str.instanceMatrix.needsUpdate=!0)}};function rm(){let i=new xe,t=new xe,e=new ct;i.add(t),e.add(Te(2.3,.86,.95,.1,3),(h,u)=>Xt("#f3a9c4","#ffd9e6",ht(u+.5)),{at:[0,.45,.1],rough:.6}),e.add(Te(2.5,.13,1.12,.06,2),"#fff3df",{at:[0,.93,.12],rough:.5});for(let h=0;h<9;h++)e.add(Vt(u=>[0,-(.1+.07*Math.sin(h*2.2))*u,0],2,.09,8),"#fff3df",{at:[-1.12+h*.28,.92,.62],rough:.5});for(let h=0;h<3;h++)e.add(h===1?cn(.42,.25):ii(.2,.4,.58),h===1?"#ff5f8f":Uc,{at:[(h-1)*.74,.42,.6],rough:.2,glow:.1});for(let h of[-1,1])e.add(Vt(u=>[h*1.12,.05+u*2.3,-.28],1,.075,10),"#fffaf4",{rough:.2}),e.add(Vt(u=>{let d=u*rt*6;return[h*1.12+Math.cos(d)*.066,.1+u*2.2,-.28+Math.sin(d)*.066]},60,.024,5),"#ff6f8f",{rough:.2});let n=Xe(56,6,(h,u)=>{let d=(h-.5)*2.9,m=u*1.2,f=Math.abs(Math.sin(h*Math.PI*7));return[d,2.56-(1-Math.cos(m))*.85-(u>.95?.09+.1*f:0),-.55+Math.sin(m)*1.5]}),s=h=>Math.floor((h/2.9+.5)*7)%2?"#fff7ec":"#ff8fb8";e.add(n,s,{rough:.45}),e.add(Wi(n),h=>Xt(s(h),"#d9708f",.25),{rough:.8});let r=[[-1.32,2.25,0],[-1.05,2.5,5],[-1.5,2.62,1],[1.32,2.25,4],[1.05,2.5,6],[1.5,2.62,2]];for(let[h,u,d]of r){let m=Pn[d],f=[h,u,.12];Xr(d)===1?e.add(cn(.52,.32),m,{at:f,rough:.12,glow:.1}):Xr(d)===2?e.add(zn(Rc(.27,.6),.1,.08,3,3),m,{at:f,rough:.12,glow:.1}):e.add(nt(.24,.28,.24,16,11),m,{at:f,rough:.12,glow:.1}),e.add(nt(.035,.06,.015,6,4),"#ffffff",{at:[h-.09,u+.1,.33],glow:.8}),e.add(Vt(x=>[dt(h,Math.sign(h)*1.12,x),dt(u-.26,1.5,x),.05-x*.3],4,.011,4),"#fff3e6")}t.add(e.mesh());let a=new xe,o=new ct,l=h=>.43-.05*((h-.5)/.5)**4;o.add(ue([[0,0],[.33,0],[.42,.08],[.43,.5],[.41,.82],[.3,.95],[0,.97]],26,3),(h,u)=>Xt("#ffe1ea","#fffaf4",ht(u*1.6)),{rough:.8,glow:.08});for(let h of[-1,1])o.add(nt(.1,.13,.1,10,8),"#fff3f0",{at:[h*.46,.36,.1],rot:[0,0,-h*.7],rough:.7});for(let h of[-1,1])o.add(nt(.15,.1,.07,12,8),"#ff7fae",{at:[h*.13,1,.12],rot:[0,0,h*.35],rough:.3});o.add(nt(.06,.06,.06,10,7),Uc,{at:[0,1,.16],rough:.2});let c=Cn(o,(h,u)=>Math.sqrt(Math.max(.01,l(u)**2-h*h)),{y:.62,dx:.15,s:1,my:.13,cx:.27});return a.add(o.mesh(),c.eyes,c.happy,c.smile,c.open),a.position.set(0,.78,-.18),a.scale.setScalar(.98),t.add(a),t.position.y=im*.7,nm(i,2.8,2),{type:"shop",root:i,sq:t,keeper:a,F:c,r:1.5,h:2.9,joy:0,ky:0,kv:0,s:0,sv:0}}var ro=2.45,Pv=.72,li=3.7,so=i=>i>-3&&i<3.5?0:(i>0?1-Math.cos((i-3.5)*.3):-(1-Math.cos((i+3)*.16)))*.9,ao=i=>{let t=Math.abs(i)/li;return t>=1?0:Pv*Math.cos(t*Math.PI/2)**2};function am(){let i=new xe,t=new ct,e=p=>{let g=0;for(let v=1;v<p.n.length;v+=3)g+=p.n[v];return g<0?Wi(p):p};t.add(e(Xe(10,60,(p,g)=>{let v=dt(16,-46,g**.9);return[(p-.5)*2*ro+so(v),.025,v]})),(p,g,v)=>{let S=Math.abs(p-so(v))/ro;return Xt(Xt("#ff9fc2","#ffc6da",.5+.5*Math.sin(v*.9+p*1.3)),"#ffeaf1",ze(.72,1,S)*.8)},{rough:.18,glow:.1});for(let p of[-1,1])t.add(Xe(8,90,(g,v)=>{let S=dt(16,-46,v),b=g*Math.PI,P=.2+.045*Math.sin(S*5);return[so(S)+p*(ro+.06)+Math.cos(b)*P,Math.sin(b)*P*.8,S]}),"#fff4e4",{rough:.5});let n=t.mesh(Pe,!1,!0);n.frustumCulled=!1,i.add(n);let s=new ct,r=new En,a=26;r.moveTo(-li,-.12);for(let p=0;p<=a;p++){let g=dt(-li,li,p/a);r.lineTo(g,ao(g)-.1)}r.lineTo(li,-.12);for(let p=0;p<=a;p++){let g=dt(2.3,-2.3,p/a);r.lineTo(g,Math.max(-.1,.4*Math.cos(g/2.3*Math.PI/2)**.8-.06))}r.closePath(),s.add(zn(r,2,.03,4,1),(p,g,v)=>Xt("#e2a35a","#f8d79c",ht(.5+.5*Math.sin(p*5)*1.4)),{rough:.8});let o=s.mesh(),l=new xe;l.add(o);let c=new ct;for(let p of[-1,1]){let g=v=>{let S=dt(-li+.35,li-.35,v);return[S,ao(S)+.34+.06*Math.sin(v*Math.PI),p*1.12]};c.add(Vt(g,34,.065,9),"#fffaf4",{rough:.2}),c.add(Vt(v=>{let S=g(v),b=v*rt*13;return[S[0],S[1]+Math.cos(b)*.056,S[2]+Math.sin(b)*.056]},200,.024,5),"#ff7f9f",{rough:.2});for(let v=0;v<7;v++){let S=dt(-li+.35,li-.35,v/6),b=ao(S);c.add(Vt(P=>[S,b-.08+P*.42,p*1.12],1,.05,7),"#fff1dc",{rough:.5}),c.add(ue([[0,.22],[.08,.19],[.13,.04],[.11,0]],12,2),Pn[[5,1,2,4,6,0,5][v]],{at:[S,b+.36+.05*Math.sin(v/6*Math.PI),p*1.12],rough:.3,glow:.1})}}l.add(c.mesh()),i.add(l);let h=new ct().add(Te(.34,.2,.3,.09,3),"#fffaf4",{rough:.8}).build(),u=new ct().add(ue([[0,-.12],[.1,-.06],[.16,.05],[.1,.13],[0,.14]],12,2),"#ff4d6d",{rot:[1.2,0,0],rough:.2}).build(),d=new ct().add(nt(.12,.012,.42,10,4),"#fff0f5",{glow:.15}).build(),m=(p,g)=>{let v=new vn(p,Pe,g);return v.frustumCulled=!1,v.receiveShadow=!0,v.instanceMatrix.setUsage(ls),i.add(v),v},f=_n(77),x=[m(h,7),m(u,6),m(d,26)].map((p,g)=>({m:p,a:Array.from({length:p.count},(v,S)=>({z:dt(12,-30,(S+f()*.7)/p.count),o:(f()-.5)*2*(g===2?2:1.75),r:f()*rt,v:g===2?1.5:1,p:f()*rt}))}));return{type:"river",root:i,river:n,bridge:l,fl:x,x:0,flow(p,g){for(let{m:v,a:S}of x)S.forEach((b,P)=>{b.z+=b.v*p*1.1,b.z>13&&(b.z-=44);let C=v===x[2].m;kn.position.set(so(b.z)+b.o,C?.035:.05+Math.sin(g*2+b.p)*.03,b.z),kn.rotation.set(C?0:Math.sin(g*1.3+b.p)*.15,C?0:b.r+g*.2,0),kn.scale.setScalar(C?.8+.3*Math.sin(b.p+g):1),kn.updateMatrix(),v.setMatrixAt(P,kn.matrix)}),v.instanceMatrix.needsUpdate=!0}}}var Hu=(i,t)=>ze(ro+.35,ro-.15,Math.abs(i-so(t)));var Yn=1.15,Zr=8,Zt=-4.4,gm=[-2.5,3.35],mn=7,sr=document.getElementById("c"),In=new bc({canvas:sr,antialias:!0,powerPreference:"high-performance"}),pe=new Ws,Ai=Ip(In,pe),Ke=new On(30,4/3,.5,400),Z=new Dc,ke=new z,Fe=new z,de=new ln,hi=new Ot,Yi=new Ba,Jr=new mt,Dn=1,Nn=1,hs=1,_={phase:"march",t:0,run:1,S:0,round:0,near:0,lane:[],line:[],pool:[],hidden:[],idle:0,touched:!1,knocks:0,arrive:0,shots:0,bloom:0,time:0,got:0,mood:"day",nextAmb:1,title:1,last:-1,camP:0,zoom:0,shake:0,moon:0},xm=i=>.42*Math.sin(i*.19)+.2*Math.sin(i*.37+2),qn=i=>{let t=xm(i+_.S);return Le.on&&(t+=(Le.zc-t)*(1-ze(li,li+4,Math.abs(i-Le.x)))),t*(1-_.arrive)},yn=i=>Le.on?ao(i-Le.x)*(1-_.arrive):0,Bc=i=>-Yn*(i+1),fo=Pp(),Yu=zp(fo);pe.add(Yu);var Nt=new js(Dp()),se=new js(Np()),it=Hp();it.x=0;it.z=0;it.sqv=0;it.s=0;it.yaw=0;it.scale=1;pe.add(Nt.rig.root,se.rig.root,it.root);Nt.st=se.st="on";se.tyaw=se.yaw=1.12;Nt.tyaw=Nt.yaw=.42;Nt.x=Nt.tx=.4;var zc=["#ff78b0","#5cc3f5","#a583f7","#ffb92e","#5fd0a8","#ff6b6b"],oo=0,_m=new Ot(zc[0]),ds={},ym=i=>{if(!ds[i]){let t=ds[i]=new js(Lp(i));t.rig.root.visible=!1,pe.add(t.rig.root)}return ds[i]},ci=new vn(Bp(),Pe,30);ci.castShadow=!1;ci.receiveShadow=!0;ci.frustumCulled=!1;pe.add(ci);var vm=["#ffa9c9","#ffe2a4","#fff3e2","#ffc58f"].map(i=>new Ot(i)),kc=new Float32Array(64);for(let i=0;i<30;i++)ci.setColorAt(i,vm[0]);var ju=160,Ds=new vn(Vp(),Pe,ju),tf=[];Ds.frustumCulled=!1;Ds.receiveShadow=!0;pe.add(Ds);for(let i=0;i<ju;i++)tf.push({x:B(-20,14),z:i%3?B(-15,-1.5):B(1.5,6.5),a:B(rt),s:B(.7,1.2)}),Ds.setColorAt(i,hi.set(Mn(["#ff8fb8","#ffffff","#ffd23c","#7fd0ff","#c9a2ff","#ffffff"])));var Qu=[["#ff9cc8","#ffe07a"],["#ffffff","#ffc62e"],["#c7b0ff","#fff0a8"]].map(([i,t])=>{let e=new vn(kp(i,t),Pe,20);return e.frustumCulled=!1,e.castShadow=!0,pe.add(e),e}),ps=[],Mm=i=>i%5<3?B(3.3,10.4):B(-5.5,-3),Sm=i=>i%3?B(-15,-1.5):B(1.5,10.4);for(let i=0;i<60;i++)ps.push({k:i%3,i:i/3|0,x:B(-19,13),z:Mm(i),b:0,t:0,v:0,w:B(rt),s:B(.85,1.25)});var Ji=[];[()=>Ic("#ffcfe4","#f58dbb",3),()=>no("#ff7fb5","#fff6fa"),()=>Uu(),()=>Lc(4),()=>Ic("#d8f5b0","#86c964",5),()=>no("#5cc6f2","#f2fbff",1.6),()=>Uu("#58c9a0"),()=>Lc(9),()=>Ic("#e6d6ff","#a98be8",11),()=>no("#ffc02e","#fff9e8",2.3),()=>Lc(13),()=>no("#a97bf5","#f8f2ff",1.8)].forEach((t,e)=>{let n=t();pe.add(n),Ji.push({m:n,i:e,ty:n.name,x:-16+e*3.1,z:e%3===1?B(-6,-4.4):B(-11,-5.5),sq:0,sv:0,r:[1.5,1,.8,.9][e%4],y:[2.4,2.6,1.6,.6][e%4],s:B(.9,1.2),k:e%7,cd:0})});var Hc=[],po=(i,t,e,n,s,r)=>(i.position.set(t,e,n),i.scale.setScalar(s),pe.add(i),Hc.push({m:i,x:t,par:r,z:n,y:e}),i);po(io("#c9f2b2","#8fdca0",34,9,5,fo),-30,-2.5,-62,1,.1);po(io("#ffdcea","#ffb3d0",30,8,7,fo),34,-2.6,-66,1,.1);po(io("#e6fbc8","#a6e59c",26,6,9,fo),6,-2.4,-50,1,.12);po(Fu("#ffe3ef","#ff9fc9","#6d2f14"),-18.5,-.4,-44,1.35,.14);po(Fu("#d9f7e4","#8fdcb8","#b0305c"),-40,-.4,-58,1.9,.1);var rr=[[-20,17,0],[-4,21,1],[14,19,2],[-34,23,3],[28,24,4]].map(([i,t,e])=>{let n=Ou(3+e*5);return n.position.set(i,t,-58-e*3),n.scale.setScalar(1.9+e%2*.5),pe.add(n),{m:n,x:i,y:t,y0:t,sq:0,sv:0,cd:0,s:n.scale.x}}),Ln=new xe;pe.add(Ln);var Ns=[];for(let i=0;i<Zr;i++){let t=new sn(Gp(i),new is({transparent:!0,opacity:.94,fog:!1,depthWrite:!1}));t.geometry.setDrawRange(0,0),t.visible=!1,t.frustumCulled=!1,Ln.add(t),Ns.push({m:t,k:0,on:!1})}var om=["cookie","straw","choco","cream"],vt,Wc=Xp(),ri=new xe;pe.add(ri);ri.add(Wc);var ho=io("#bdeeb0","#8fdca0",15,4.2,0,fo);ho.position.set(0,-3.6,-2);ri.add(ho);var us=[];function lm(i){vt&&(ri.remove(vt.root),vt.root.traverse(t=>t.geometry&&t.geometry.dispose())),vt=Wp(om[i%om.length]),vt.root.scale.setScalar(.86),vt.root.position.z=-8,ri.add(vt.root),vt.sq=0,vt.sv=0,vt.open=0,vt.openT=0,vt.rattle=0,us=[];for(let t of qc)t.count=0;for(let t of qc)vt.root.add(t)}var Mt=null,le=new js(Yp());pe.add(le.rig.root);le.rig.root.visible=!1;var qi=Qp();pe.add(qi);qi.visible=!1;qi.renderOrder=5;var Ls=new sn(new Pa(.82,1,48),new is({color:"#fff6c0",transparent:!0,opacity:.9,depthTest:!1,depthWrite:!1,fog:!1}));pe.add(Ls);Ls.visible=!1;Ls.renderOrder=4;var Us=Zp(),Iv=Us[10].x-Us[0].x+1.1,Qr=new xe;pe.add(Qr);Us.forEach((i,t)=>{Qr.add(i.m),i.i=t,i.y=0,i.v=0,i.rz=0,i.rv=0,i.out=0});var cs=new xe;Ke.add(cs);pe.add(Ke);cs.visible=!1;for(let i=0;i<7;i++){let t=Ou(31+i,i%2?"#fff0f8":"#ffffff");t.position.set(i%2*1.4,-4.4+i*1.5,-9-i%3*.3),t.scale.set(2.6,1.5,1.2),cs.add(t)}var mo=64,Jt=new Nc(128),tn=new Fc(16);pe.add(...Jt.meshes,...tn.meshes);var uo=[0,1,2].map(sm),Je=rm(),Le=am(),Ei=[...uo,Je,Le];for(let i of Ei)i.on=!1,i.x=40,i.z=i.type==="river"?0:-4.9,i.root.visible=!1,pe.add(i.root);var bm=Fp(),wm=90,Xc=bm.map(i=>{let t=new vn(i,Pe,wm);return t.castShadow=!0,t.frustumCulled=!1,t.count=0,t.instanceMatrix.setUsage(ls),pe.add(t),t}),qc=bm.map(i=>{let t=new vn(i,Pe,48);return t.frustumCulled=!1,t.count=0,t}),Ri=[],pn=[],Tm=new Array(mn).fill(0),ar=new Array(mn).fill(0);function Sn(i,t,e,n,s=0,r=0,a=0,o={}){if(Ri.length>190)return null;let l={k:i,st:"air",x:t,y:e,z:n,vx:s,vy:r,vz:a,a:B(rt),b:B(rt),sa:B(-6,6),sb:B(-6,6),s:.2,ts:1,t:0,hits:0,...o};return Ri.push(l),l}function Yc(i,t=0){return i.st==="fly"||i.st==="pile"||i.st==="shot"||i.st==="pay"?!1:(i.st="fly",i.t=-t,i.fx=i.x,i.fy=i.y,i.fz=i.z,i.d=.55+Math.abs(i.x-it.x)*.02,!0)}function Lv(i){pn.length<it.slots.length?(i.st="pile",i.i=pn.length,pn.push(i),ar[i.k]++,_.got++,it.sqv-=1.5,Z.sfx("pick"),Oe("dot",it.x,1.5,it.z,3,Ci[i.k],2.2,.09)):(_.got++,i.st="air",i.x=it.x+B(-.4,.4),i.y=2.1,i.vx=B(-2.6,2.6),i.vy=B(4,6),i.vz=B(1,3),i.over=!0,it.sqv-=1.2,Z.sfx("pick"))}var Ci=Pn,Dv=Is.map(i=>new Ot(i)),Nv=Nu.map(i=>new Ot(i));function ef(i,t=1){for(let e=0;e<t;e++)if(!Sn(i.kind,i.x,i.y+i.h*.8,i.z,B(-1.2,1.2),B(5,7),B(-.4,1),{auto:B(.35,.6)}))return}var nf=420,cm={star:new ct().add(ii(1,.3,.5),"#ffffff").build(),heart:new ct().add(cn(1.7,.25),"#ffffff").build(),dot:new ct().add(nt(.8,.8,.8,10,8),"#ffffff").build(),flake:new ct().add(Te(1.5,.9,.12,.05,1),"#ffffff").build()},fs={},Am=new is({fog:!1,transparent:!0,depthWrite:!1,blending:ka});Am.onBeforeCompile=i=>{i.vertexShader=i.vertexShader.replace("#include <common>",`#include <common>
varying vec2 vP;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vP=position.xy;`),i.fragmentShader=i.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vP;`).replace("#include <color_fragment>",`#include <color_fragment>
float r2=dot(vP,vP);diffuseColor.rgb*=max(0.,1.-r2)*max(0.,1.-r2)*.3+smoothstep(.05,.0,r2)*.4;`)};{let i=new vn(new qs(2,2),Am,nf);i.frustumCulled=!1,i.count=0,i.renderOrder=3,i.setColorAt(0,hi.set("#fff")),pe.add(i),fs.glow={m:i,a:[]}}for(let i in cm){let t=new vn(cm[i],new is({fog:!1}),nf);t.frustumCulled=!1,t.count=0,t.instanceMatrix.setUsage(ls),t.setColorAt(0,hi.set("#fff")),pe.add(t),fs[i]={m:t,a:[]}}function hn(i,t,e,n,s,r,a,o,l,c,h=-5,u=1.2){let d=fs[i];d.a.length>=nf&&d.a.shift(),d.a.push({x:t,y:e,z:n,vx:s,vy:r,vz:a,s:o,c:new Ot(l),t:0,l:c,g:h,d:u,a:B(rt),w:B(-7,7),b:B(rt)})}function Oe(i,t,e,n,s,r,a=3,o=.12,l=.8,c=-5){for(let h=0;h<s;h++){let u=B(rt),d=B(-1,1),m=Math.sqrt(1-d*d),f=a*B(.5,1.1);hn(i,t,e,n,Math.cos(u)*m*f,d*f+a*.35,Math.sin(u)*m*f*.7,o*B(.7,1.3),Array.isArray(r)?Mn(r):r,l*B(.7,1.2),c)}}var ui=["#ff5f8f","#ffb52e","#fff07a","#8fe07c","#6fd0ff","#c39bff","#ffffff"];function lr(i,t,e,n,s=1){let r=i===1?"star":i===5||i===0?"heart":"dot",a=Math.round((i===6?40:32)*Math.sqrt(s));hn("glow",t,e,n,0,0,0,2.2*s,"#ffe9c0",.3,0);for(let o=0;o<a;o++){let l=o/a*rt,c=8.4*s*B(.95,1.03),h=Math.cos(l)*c,u=Math.sin(l)*c;if(r==="heart")h=Math.sin(l)**3*8.6*s,u=(.95*Math.cos(l)-.36*Math.cos(2*l)-.14*Math.cos(3*l)-.06*Math.cos(4*l)+.1)*8.2*s;else if(r==="star"){let x=.62+.38*Math.abs(o/a*5%1*2-1);h*=x*1.12,u*=x*1.12}else if(i===6){let x=o/a;if(x>.56){let p=x>.78?1:-1,g=(x-.56)%.22/.22*rt;h=p*6.1*s+Math.cos(g)*2.9*s,u=6.3*s+Math.sin(g)*2.9*s}else{let p=x/.56*rt;h=Math.cos(p)*7*s,u=Math.sin(p)*6.4*s}}else if(i===3){let x=.62+.38*Math.abs(Math.sin(l*2.5));h*=x*1.15,u*=x*1.15}else if(i===2){let x=o%2?1:.55;h*=x,u*=x}else if(i===4){let x=.3+.75*(o/a),p=o/a*rt*2;h=Math.cos(p)*c*x,u=Math.sin(p)*c*x}let d=B(1.15,1.55),m=B(-.5,.5),f=o%3?Ci[i]:"#fff6d8";hn(r,t,e,n,h,u,m,.21*s,f,d,-1.5,1.9),o%2===0&&hn("glow",t,e,n-.1,h,u,m,.5*s,Ci[i],d*.9,-1.5,1.9)}for(let o=0;o<12*s;o++){let l=B(rt),c=B(1,5)*s;hn("glow",t,e,n,Math.cos(l)*c,Math.sin(l)*c,0,B(.14,.28),Mn(["#fff3c0","#ffd0e8",Ci[i]]),B(.9,1.7),-2,1.7)}Z.sfx("boom"),_.shake=Math.max(_.shake,.12*s)}var co=Op.map(i=>{let t=new vn(i(),Pe,16);return t.frustumCulled=!1,t.castShadow=!1,t.count=0,t.setColorAt(0,hi.set("#fff")),pe.add(t),t}),si=[];function Uv(i,t){si.length>14||si.push({x:i.x+.3,y:i.h*1.02+.3,z:i.z+.2,c:i.rig.color,k:i.kind,g:t%2,i:t,t:0,vx:B(-.2,.5),ph:B(rt),l:3.4})}function Zu(i){for(let t=i.length-1;t>0;t--){let e=Math.random()*(t+1)|0;[i[t],i[e]]=[i[e],i[t]]}return i}var Qc=[{f:.98,z:0},{f:.43,z:1},{f:-.5,z:1},{f:0,z:1}];function Fv(i){_.pool=i?["cake","bear","ice",...Zu(Du.filter(t=>!["cake","bear","ice"].includes(t)))]:Zu(Du.slice()),_.lane=[],_.line=[],_.hidden=[],_.nextIn=0}function Vc(i){let t=_.lane.map(r=>r.spot),e=[1,0,2,3].find(r=>!t.includes(r));if(e===void 0||!_.pool.length)return;let n=ym(_.pool.shift());n.spot=e,n.st="lane",n.rig.root.visible=!0,n.scale=n.tscale=1,n.jy=n.jv=0,n.slot=-1,n.y=0,n.ground=0;let s=Qi();return n.z=n.tz=gm[Qc[e].z],n.tx=s.cx+s.hw*Qc[e].f,n.x=i?n.tx:s.cx+s.hw+2.2,n.tyaw=-.1,n.yaw=0,n.wave=!0,_.lane.push(n),n}function Qi(){return{cx:we.x,hw:we.d*Math.tan(Ke.fov*Math.PI/360)*Ke.aspect}}function Wu(i,t=_.line.length){let e=_.lane.indexOf(i);e>=0&&_.lane.splice(e,1);let n=!i.wasIn;i.wasIn=!0,t=ht(t,0,_.line.length),_.line.splice(t,0,i),i.st="arc",i.arcT=0,i.arcD=.56,i.ax=i.x,i.ay=i.y+i.jy,i.az=i.z,i.jy=0,i.jv=0,i.wave=!1,i.tyaw=.5,i.happy=.8,sf(),Z.sfx("whoosh"),Z.sfx("voice",i.key),n&&(_.nextIn=Math.max(_.nextIn,_.line.length<3?2.2:3.2),_.title>0&&_.title===1&&(_.title=.999))}function sf(){_.line.forEach((i,t)=>i.slot=t),Z.line=_.line.map(i=>i.key)}function Ov(i){let t=_.line.length;if(i.st="line",i.y=0,i.squash(3),Z.sfx("join"),Oe("heart",i.x,1.1,i.z+.3,9,["#ff7fae","#ffffff",i.rig.color],3.2,.12),ef(i,2),_.line.forEach((e,n)=>{let s=Math.abs(n-i.slot);s&&he(.1*s,()=>{e.st==="line"&&e.jump(3.4)})}),he(.12*t+.1,()=>{se.jump(3),it.sqv-=3}),Nt.happy=.8,Nt.jump(2.4),t>_.peak){_.peak=t,Z.level=t;let e=Ns[t-1];e&&!e.on&&(e.on=!0,e.k=0,e.m.visible=!0,e.col=i.rig.band,e.p=1,e.m.material.color.set(i.rig.band)),t%2===0&&Bv()}t>=Zr&&_.phase==="march"&&(_.phase="full",_.t=0)}function Bv(){for(let i of ps)i.t=1;for(let i of Ji)i.sv+=5;for(let i of rr)i.sv+=3;_.zoom=1,_.line.length>=4&&Ai.go("noon",5)}var lo=[],he=(i,t)=>lo.push({t:i,f:t});function zv(i){let t=_.phase==="march"||_.phase==="full"?_.line:[..._.line,..._.hidden],e=t.indexOf(i);t.forEach((n,s)=>{let r=Math.abs(s-e);he(r*.105,()=>{n.st!=="line"&&n.st!=="plaza"||(n.jump(s===e?6.4:5.2),_.time-n.popT>.8&&(n.popT=_.time,ef(n),Z.sfx("drop",r)))})});for(let n of Jt.list)he(.08+Math.abs(n.x-i.x)*.09,()=>Jt.jump(n,3.2));_.run&&he(t.length*.105,()=>{se.jump(3.4),it.sqv-=3})}var kv={cake:"top",pudding:"wobble",bear:"flip",ice:"tall",donut:"roll",cotton:"puff",candy:"top",cookie:"flip",hotcake:"flip",choco:"wobble"};function hm(i){i.do(kv[i.key],i.key==="ice"||i.key==="pudding"||i.key==="candy"?1.1:.8),i.happy=1.2,i.sing=.6,i.tv=7,Z.sfx("voice",i.key),Z.sfx("boing",i.slot%3),Oe("star",i.x,i.h*.8,i.z+.4,8,[i.rig.color,"#ffffff","#ffe36b"],3.6,.11),zv(i)}function Em(){Nt.spin+=rt,Nt.jump(4.4),Nt.happy=1.4,Nt.armT=1,he(.7,()=>Nt.armT=0),oo=(oo+1)%zc.length,_m.set(zc[oo]),Z.sfx("magic");let i=rf();Oe("star",i.x,i.y,i.z,22,ui,4.6,.13,1),Oe("dot",Nt.x,1,Nt.z,14,[zc[oo],"#ffffff"],3.4,.08);for(let n of ps)Math.random()<.6&&(n.t=1);if(_.time-(_.lastRain||-9)<.5)return;_.lastRain=_.time;let t=5,e=Qi();for(let n=0;n<t;n++)he(.1+n*.08,()=>Sn(B(mn)|0,dt(_.run?it.x+1:e.cx-4,Nt.x+1.6,(n+B())/t),B(6.5,8),Nt.z*.3+B(-.4,.6),0,-1,0,{auto:2.2}))}function rf(){let i=Nt.rig.wand;return i.updateWorldMatrix(!0,!1),ke.set(0,1.06,0).applyMatrix4(i.matrixWorld)}function Vv(){it.sqv-=7,se.jump(4.6),se.happy=1,Z.sfx("burst"),Oe("star",it.x,1.7,it.z,10,ui,4,.1),Math.random()<.5&&Z.sfx("neigh");let i=Math.min(pn.length,10);for(let t=0;t<i;t++){let e=pn.pop();ar[e.k]--,_.got--,e.st="air",e.x=it.x+B(-.5,.5),e.y=1.6+t*.04,e.z=it.z;let n=_.run?B(.6,-it.x+.5):B(-7,2);e.vy=B(8.5,11);let s=2*e.vy/13;e.vx=n/s,e.vz=(_.run?B(-.4,.4):B(-6,-2.5))/s,e.hits=0,e.auto=s+.5,e.spill=!0,e.s=1}if(!i)for(let t=0;t<3;t++)Sn(B(mn)|0,it.x,1.6,it.z,B(-1,2),B(6,8),0,{auto:.9})}function Rm(i,t){ri.updateMatrixWorld(),Jr.set(i/Dn*2-1,1-t/Nn*2),Yi.setFromCamera(Jr,Ke);let e=Yi.intersectObjects([vt.wall,vt.roof,vt.trim],!1),n=e[0],s,r,a=!1,o=n?_.parts[Cm(n.object,n.face.a,vt.root.worldToLocal(Fe.copy(n.point)))]-1:-1,l=pn.length-1;for(;l>0&&pn[l].k===o;)l--;let c=pn.splice(Math.max(0,l),1)[0];if(c)s=c.k,ar[s]--,r=c,r.x=it.x,r.y=2,r.z=it.z;else{a=!0,s=_.freeK=((_.freeK||0)+1)%mn;let h=rf();if(r=Sn(s,h.x,h.y,h.z),!r)return;Nt.armT=1,he(.25,()=>Nt.armT=0)}if(_.shots++,r.st="shot",r.free=a,r.t=0,r.fx=r.x,r.fy=r.y,r.fz=r.z,it.sqv-=1.6,r.s=1,n)r.hit=!0,r.o=n.object,r.fi=n.face.a,r.p=n.point.clone(),r.n=n.face.normal.clone().transformDirection(n.object.matrixWorld),r.d=.5;else{let h=Yi.ray.origin,u=Yi.ray.direction;if(u.y*40+h.y<.5){let d=-h.y/u.y;r.p=h.clone().addScaledVector(u,Math.min(d,40)),r.ground=!0,r.d=.55}else{let d=(-15-h.z)/u.z;r.p=h.clone().addScaledVector(u,d),r.d=.62}}Z.sfx("whoosh")}function Gv(i){if(i.hit){let t=i.k;ke.copy(i.p),vt.root.worldToLocal(ke),Pm(Cm(i.o,i.fi,ke),t,ke),vt.sv+=1.6,Z.sfx("splat",_.shots),Oe(t===5||t===0?"heart":t===1?"star":"dot",i.p.x,i.p.y,i.p.z+.3,9,[Ci[t],"#ffffff"],3.4,.13,.7),Oe("star",i.p.x,i.p.y,i.p.z+.3,4,"#fff6c0",2.6,.1);{let e=qc[t],n=Tm[t]++%48;Fe.copy(i.n),de.position.copy(ke).addScaledVector(Fe,.1),de.lookAt(ke.clone().addScaledVector(Fe,2)),de.rotateZ(B(-.4,.4)),de.scale.setScalar(i.free?1.5:2),de.updateMatrix(),e.setMatrixAt(n,de.matrix),e.count=Math.max(e.count,n+1),e.instanceMatrix.needsUpdate=!0}i.st="gone"}else if(i.ground){i.st="air",i.x=i.p.x,i.y=.3,i.z=i.p.z,i.vx=B(-1,1),i.vy=5,i.vz=0,i.auto=1.4,Z.sfx("drop");for(let t of _.line)Math.hypot(t.x-i.x,t.z-i.z)<2&&t.jump(5)}else lr(i.k,i.p.x,i.p.y,i.p.z,i.free?.72:1),i.st="gone"}function Cm(i,t,e){if(i===vt.wall||i===vt.roof)return i.userData.part[t];let n=1e9,s=12;for(let r of[vt.wall,vt.roof]){let a=r.geometry.attributes.position.array,o=r.userData.part;for(let l=0;l<a.length;l+=9){let c=(a[l]-e.x)**2+(a[l+1]-e.y)**2+(a[l+2]-e.z)**2;c<n&&(n=c,s=o[l/3])}}return s}function Pm(i,t,e){let n=i>4&&i<10?vt.roof:vt.wall,s=n.geometry.attributes.position.array,r=n.userData.part,a=[],o=0,l=0,c=0;if(!e){for(let h=0;h<r.length;h++)r[h]===i&&(o+=s[h*3],l=Math.min(c?l:99,s[h*3+1]),c++);e={x:o/c,y:l,z:1}}for(let h=0;h<r.length;h++)r[h]===i&&a.push([Math.hypot(s[h*3]-e.x,s[h*3+1]-e.y,s[h*3+2]-e.z),h*3]);a.sort((h,u)=>h[0]-u[0]),us=us.filter(h=>h.id!==i),us.push({M:n,L:a,i:0,id:i,t:0,q:(n===vt.roof?Nv:Dv)[t]}),_.parts[i]=t+1,!_.whole&&_.parts.every(h=>h)&&(_.whole=!0,he(.75,Wv))}function Hv(i){if(us.length){for(let t of us){t.t+=i;let e=ht(t.t/.7),n=t.L[t.L.length-1][0]*(e*(1.6-.6*e))+.05,s=t.M.geometry.attributes.color.array;for(;t.i<t.L.length&&t.L[t.i][0]<=n;){let r=t.L[t.i++][1];s[r]=t.q.r,s[r+1]=t.q.g,s[r+2]=t.q.b}t.M.geometry.attributes.color.needsUpdate=!0}us=us.filter(t=>t.i<t.L.length)}}function Wv(){Z.sfx("fan"),vt.sv+=7;for(let i=0;i<70;i++)he(i*.012,()=>hn(i%2?"star":"glow",Zt+B(-6.5,6.5),B(1,12),-5+B(-1,1),0,B(.5,2),0,i%2?B(.1,.24):B(.3,.6),Mn(ui),B(.7,1.5),-.6,.5));[[-4.9,8.2],[4.9,8.2],[-2.7,10.6],[2.7,10.6],[0,13]].forEach(([i,t],e)=>he(.12+e*.13,()=>lr(e,Zt+i,t,-9,.8)));for(let i of[..._.line,..._.hidden,Nt,se])he(B(.4),()=>{i.jump(6.5,rt),i.happy=2})}var Zi=[],Gc=1;function Ju(i,t){if(!Mt||Mt.s<.9)return!1;let[,e]=fe(Zt,.1,Mt.z),[,n]=fe(Zt,.1+(Mt.top+.15)*Mt.s,Mt.z),[s]=fe(Zt,1,Mt.z),r=1.55*Mt.s*cr(Mt.z),a=ht((e-t)/(e-n));return t>n&&t<e+10&&Math.abs(i-s)<r*(1-a*.5)+8}function Im(i){if(i&&(!Mt||Mt.s<.9||!Mt.parts.some(l=>l.on)||Zi.some(l=>l.b===i)))return;if(Mt.sv+=5,!_.bloom){Z.sfx("boing",1),Oe("dot",Zt,2.4,Mt.z+1.6,6,["#ffffff","#ffd0e2"],2.6,.1);return}let t=Mt.parts.filter(l=>l.on);if(!t.length)return;let e=Math.max(...t.map(l=>l.t)),n=t.find(l=>l.t===e);n.on=!1;let s=[..._.line,..._.hidden,Nt,se],r=s.filter(l=>l.fed!==Gc);r.length||(Gc++,r=s);let a=r.filter(l=>l.z>-.5),o=i||Mn(a.length?a:r);o.fed=Gc,pe.attach(n.m),Zi.push({p:n,b:o,t:0,x:n.m.position.x,y:n.m.position.y,z:n.m.position.z,s:n.m.scale.x,n:0}),Z.sfx("whoosh"),_.served=(_.served||0)+1,o.jump(3),t.length===1&&he(2.6,Xv)}function Xv(){Mt&&(Z.sfx("fan"),Oe("star",Zt,1.6,Mt.z+1.2,24,ui,5,.15),Mt.parts.forEach((i,t)=>he(t*.06,()=>{if(!Mt)return;let e=Zi.findIndex(n=>n.p===i);e>=0&&Zi.splice(e,1),Mt.root.add(i.m),i.m.position.copy(i.home),i.m.rotation.set(0,0,0),i.g=.01,i.on=!0,i.m.visible=!0,Mt.sv+=1,Z.sfx("pop")})),he(1,()=>lr(5,Zt,11,-9,1.3)))}function qv(i){for(let t of Zi){let e=t.p.m,n=t.b;t.t+=i;let s=ht(t.t/.7),r=s*s*(3-2*s),a=n.x,o=n.y+n.ground+n.jy+n.h*.5,l=n.z+(n.rig.r||.6)*n.scale*.95;e.position.set(dt(t.x,a,r),dt(t.y,o,r)+Math.sin(s*Math.PI)*1.7,dt(t.z,l,r)),e.rotation.y=r*rt+.5;let c=t.t<.7?0:1+Math.floor((t.t-.7)/.2);c>t.n&&c<=4&&(t.n=c,n.squash(2.6),n.sing=.16,n.happy=1,Z.sfx("munch",c),Oe("dot",a,o,l+.1,5,["#fff6e6","#ffd98e","#ff9ab8"],1.9,.08),c===4&&(n.jump(5.4,rt),n.happy=2.2,Oe("heart",a,o+.5,l,9,["#ff7fae","#ffffff"],3,.14),Z.sfx("voice",n.key))),e.scale.setScalar(t.s*dt(1,.62,r)*[1,.8,.58,.34,0][Math.min(4,c)]+1e-4),e.visible=c<4}for(let t=Zi.length-1;t>=0;t--)Zi[t].t>1.5&&Zi.splice(t,1)}var um=-9;function Lm(i,t){let[e,n]=ir(i,t,Ln.position.z),s=Math.hypot((e-Ln.position.x)/Ln.scale.x,(n-Ln.position.y)/Ln.scale.y),r=Ns.filter(u=>u.on).length;if(!r||n<Ln.position.y||s>21.6||s<20.5-r*.84-.7)return!1;let a=ht(Math.round((20.5-s)/.84),0,r-1),o=Ns[a];if(_.time-um<.07&&a===_.bowI)return!0;um=_.time,_.bowI=a,o.p=1,Z.sfx("note",a%8);let[l,c,h]=ir(i,t,-5);for(let u=0;u<5;u++)hn(u%2?"star":"glow",l+B(-.3,.3),c+B(-.3,.3),h,B(-1,1),B(-1.5,1.2),0,u%2?B(.12,.24):B(.16,.34),u%3?o.col:"#fffbe0",B(.6,1.2),-2.5,1);if(_.time-(_.bowS||-9)>.22){_.bowS=_.time;let[u,d]=ir(i,t,.8);Sn(B(mn)|0,u,Math.min(d,9),.8,B(-.5,.5),.5,0,{auto:1.7})}return!0}function Dm(){if(_.phase!=="gate"||vt.openT)return;_.knocks++,vt.rattle=1,Z.sfx("knock"),Oe("star",Zt,2,-6,7,["#ffe36b","#ffffff"],3,.13),vt.sv+=1;for(let t of[..._.line,Nt,se])Math.random()<.5&&t.jump(2.6);for(let t of _.hidden)t.happy=.7,t.jump(2.5);for(let t of Jt.list)he(B(.12),()=>Jt.jump(t,3));_.knocks>=3?Yv():he(.32,()=>Z.sfx("giggle",2+_.knocks))}function Yv(){vt.openT=1,_.phase="party",_.t=0,Ai.go("night",6),Z.sfx("door"),Z.sfx("cheer"),Z.party=1,Z.level=8;for(let e=0;e<60;e++)hn(e%3?"flake":"star",Zt+B(-1,1),B(1,3),-5.6,B(-6,6),B(3,11),B(2,10),B(.1,.17),Mn(ui),B(1.4,2.6),-6,1);let i=[...Array(mn).keys()].sort((e,n)=>ar[n]-ar[e]),t=pn.length;Mt=qp(t>=36?4:t>=16?3:2,i.slice(0,3)),Mt.z=-7.4,Mt.s=.3,Mt.sq=0,Mt.sv=0,Mt.tilt=0,pe.add(Mt.root);for(let e of[..._.line,Nt,se])e.jump(B(5,7),rt),e.happy=1.5;for(let e of Jt.list)Jt.jump(e,B(4,6));rM();{let e=Math.min(mo-Jt.n,_.ahead);for(let n=0;n<e;n++)he(1.5+n*.07,()=>{let s=Jt.add(Zt+B(-.8,.8),.2,-6.2,Mn(Is),{live:!0,d:1.05,h:B(2.6,3.6),done:r=>{r.joy=1,Z.sfx("drop",r.i%5)}});s&&(s.tx=Zt+B(-6,6),s.tz=5.9)})}_.hidden.forEach((e,n)=>he(.55+n*.3,()=>{e.st="arc",e.arcT=0,e.arcD=.95,e.ax=e.x,e.ay=0,e.az=e.z,e.tx=Zt+(n?2.4:-2.4),e.tz=3,e.arcH=3.4,e.happy=2,e.tscale=1.22,e.out=!0,Z.sfx("voice",e.key),Z.sfx("giggle",5),Oe("heart",e.x,1.6,e.z,12,["#ff7fae","#ffffff"],4,.16)}))}function af(i){let t=Mt.candles[i];if(!t.lit)return;t.lit=!1,_.blown=(_.blown||0)+1,Z.sfx("blow",_.blown-1),t.m.getWorldPosition(ke),ke.y+=.95;{let o=ke.x,l=ke.y,c=ke.z;for(let h=0;h<9;h++)he(h*.12,()=>hn("dot",o+B(-.05,.05),l-.2,c,B(-.15,.15),B(.7,1.1),0,B(.09,.16),"#f3ecff",1.1,.2,.3))}Oe("dot",ke.x,ke.y,ke.z,8,["#ffffff","#d9d0ff"],1.6,.13,1,1.5);let e=ke.x,n=ke.y,s=ke.z,r=Zt+(i-1)*3.2*.86*(i===1?0:1),a=i===1?13.2:10.7;for(let o=0;o<26;o++)he(o*.022,()=>{let l=o/25,c=l*l*(3-2*l);hn("star",dt(e,r,c)+Math.sin(l*9)*.5,dt(n,a,c),dt(s,-9,c),0,0,0,.2*(1-l*.3),Mn(["#ffe36b","#fffbe0"]),.7,0)});he(.6,()=>{lr(1,r,a+1,-10,.7),vt.sv+=3});for(let o of[..._.line,..._.hidden])he(B(.3),()=>o.jump(5));_.blown>=3&&he(1,Qv)}function Qv(){_.phase="bloom",_.t=0,_.bloom=1;let i=[...new Set(_.parts.filter(e=>e).map(e=>e-1))],t=i.length>1?i:Zu([0,1,2,3,4,5,6]);[12,10,11,0,1,2,3,4,5,6,7,8,9].filter(e=>!_.parts[e]).forEach((e,n)=>he(.4+n*.17,()=>{_.parts[e]||(Pm(e,t[(n*3+1)%t.length]),vt.sv+=1,Z.sfx("note",n%8))})),Z.party=2,Z.sfx("fan"),he(.5,()=>Z.sfx("cheer")),vt.sv+=7;for(let e of[..._.line,..._.hidden,Nt,se])e.jump(8,rt*2),e.happy=3;for(let e=0;e<10;e++)he(e*.5,()=>lr(e%mn,Zt+B(-9.5,9.5),B(8.5,14.5),-15,B(.95,1.45)));for(let e=0;e<26;e++)he(.8+e*.06,()=>Sn(e%mn,Zt+B(-7,7),B(11,14),B(-1,5),0,-1,0,{auto:B(1.8,3)}));for(let e=0;e<110;e++)he(e*.025,()=>hn("flake",Zt+B(-10,10),B(11,14),B(-4,7),B(-1,1),B(-2,0),0,B(.09,.15),Mn(ui),B(3,4.4),-2.2,1.6))}var Zv=i=>{let t=i%2?1:-1,e=i/2|0;return[Zt+t*(2.9+e*1.62),-2.1+e*.62]};function Jv(){_.phase="arrive",_.t=0,Ai.go("eve",5),Z.sfx("fan")}function Nm(i){Nt.rig.root.visible=!0,_.phase="march",_.t=0,_.run=1,_.near=0,_.arrive=0,_.knocks=0,_.blown=0,_.bloom=0,_.shots=0,_.peak=0,_.parts=new Array(13).fill(0),_.whole=!1,_.served=0,Gc++,us=[],Jt.clear(),tn.list.length=0;for(let t of Object.values(ds))t.bal=null;if(_.lights=0,_.dark=0,_.kidP="",Z.night=!1,jv(i),Zi.length=0,Mt)for(let t of Mt.parts)pe.remove(t.m),t.m.geometry&&t.m.geometry.dispose();_.S=Math.round(_.S/Yn)*Yn+Z.beat%1*Yn,le.rig.root.visible=!1,Mt&&(pe.remove(Mt.root),Mt.root.traverse(t=>t.geometry&&t.geometry.dispose()),Mt=null);for(let t of[..._.line,..._.hidden,..._.lane])t.st="off",t.rig.root.visible=!1,t.hop=!1,t.wasIn=!1,t.out=!1,t.tscale=t.scale=1;Z.party=0,Z.level=0;for(let t of Ns)t.on=!1,t.k=0,t.m.visible=!1;if(Tm.fill(0),i?lm(0):(_.round++,lm(_.round)),Nt.tx=.4,Nt.tz=0,Nt.tyaw=.16,se.tyaw=1.12,Nt.tscale=se.tscale=1,it.scale=1,!i){Nt.x=-1,Nt.z=0,se.x=-4,se.z=0,it.x=-6,it.z=0,we.x=-1,we.d=15.5,we.y=4.2,we.py=2.2,Ai.go(["day","dawn","noon"][_.round%3],.01);for(let t of Ji)t.x=B(-17,14),t.z=B(-11,-4.4);for(let t of ps)t.x=B(-19,13),t.z=Mm(t.i*3+t.k),t.t=0,t.b=0;tf.forEach((t,e)=>{t.x=B(-20,14),t.z=Sm(e)})}Ri=Ri.filter(t=>t.st==="pile"),Fv(i),sf(),of(0,!0),Vc(!0),Vc(!0),Vc(!0)}function Kv(){if(_.phase!=="leave"){_.phase="leave",_.t=0,Z.party=0,Z.level=1,Z.sfx("moon"),le.jump(5),le.happy=3,_.bedShut=!1,uM(),[..._.line,..._.hidden].sort((i,t)=>i.z-t.z).forEach((i,t)=>{i.st="bed",i.bt=-.25-t*.15,i.ax=i.x,i.az=i.z,i.wave=!0,i.happy=1});for(let i of[Nt,se])i.happy=1,i.jump(4)}}function $v(i,t,e,n){i.bt+=e,i.bt>0&&!i.hop&&(i.hop=!0,Z.sfx("drop",t%5));let s=ht(i.bt/.8),r=Zt+(t%3-1)*.5;i.bt>0&&(i.x=dt(i.ax,r,s),i.z=dt(i.az,-5.2,s)-ze(.85,1.35,i.bt)*2.4,i.y=Math.sin(s*Math.PI)*(i.az>-1?3.6:1.8),i.tyaw=0,i.happy=1),i.bt>1.45&&(i.rig.root.visible=!1),i.update(e,n,1,0,Yn)}var fm=[["house",13],["shop",15],["river",16],["house",12],["house",13],["shop",13],["house",13]],qr=[],Um=(i,t)=>Le.on?Hu(i-Le.x,t)*ht((Math.abs(t-qn(i))-.95)*8)*(1-_.arrive):0;function jv(i){for(let t of Ei)t.on=!1,t.root.visible=!1;_.stopAt=_.S+(i?9.5:12),_.stopI=0,_.ahead=6}function tM(i,t,e,n){if(_.phase==="march"||_.phase==="leave2")for(;_.stopAt<_.S+32;){let[s,r]=fm[_.stopI++%fm.length];s==="river"&&(Le.on||_.line.length>4)&&(s="house");let a=s==="house"?uo.find(l=>!l.on):s==="shop"?Je.on?null:Je:Le,o=_.stopAt-_.S;if(_.stopAt+=r,!!a)if(a.on=!0,a.x=o,a.z=a===Le?0:-4.9,a.met=!1,a.openT=a.open=0,a.cd=0,a.peek=0,a===Le)a.zc=xm(o+_.S),a.root.rotation.y=0;else for(let l of Ji)Math.abs(l.x-o)<3.1&&l.z>-8.6&&(l.z=B(-12.5,-9))}for(let s of Ei){if(!s.on)continue;if(s.x-=t,s!==Le&&(s.z+=e),s.x<we.x-(s===Le?30:Qi().hw*1.5+3)||n>.9){s.on=!1,s.root.visible=!1,s.type==="house"&&!s.met&&(_.ahead+=6);continue}if(s.root.visible=!0,s===Le){s.root.position.set(s.x,-.6*ze(0,.3,n),0),s.bridge.position.z=qn(s.x),s.bridge.visible=n<.3,s.flow(i,_.time);continue}s.sv+=(-s.s*120-s.sv*7)*i,s.s+=s.sv*i;let r=n>0?ht((Math.hypot(s.x-Zt,s.z)-10)/2)*(s.z>1?0:1):1,a=s.s*.04+Math.abs(Math.sin(Z.beat*Math.PI))*.012;if(s.root.position.set(s.x,0,s.z),s.root.scale.setScalar(r+1e-4),s.sq.scale.set(1-a*.5,1+a,1-a*.5),s===Je){s.kv+=(-s.ky*90-s.kv*6)*i,s.ky+=s.kv*i,s.joy=Math.max(0,s.joy-i);let o=Math.abs(Math.sin(Z.beat*Math.PI));s.keeper.position.y=.78+o*.07+Math.max(0,s.ky)*.16,s.keeper.rotation.z=Math.sin(Z.beat*Math.PI)*.05,s.F.eyes.visible=s.F.smile.visible=s.joy<=0,s.F.happy.visible=s.F.open.visible=s.joy>0}else s.rattle=Math.max(0,s.rattle-i*2.2),s.open=ie(s.open,s.openT,9,i),s.door.rotation.y=-s.open*1.9+Math.sin(_.time*50)*s.rattle*.05,s.openT&&_.time>s.shut&&(s.openT=0),!s.met&&!s.openT&&Math.abs(s.x-we.x)<5&&_.time>s.peek&&(s.peek=_.time+2.6,s.rattle=.6,s.sv+=1.2,_.touched&&Z.sfx("giggle",9),s.open=.22)}}function eM(i,t){for(let e of Ei){if(!e.on||e===Le)continue;let[n,s]=fe(e.x,1.85,e.z+.8),r=cr(e.z+.8);if(Math.abs(i-n)<1.42*r+8&&Math.abs(t-s)<1.8*r+8)return e===Je?sM():nM(e),!0}return!1}function nM(i){if(Z.sfx("knock"),i.rattle=1,i.sv+=3,Oe("star",i.x,1.5,i.z+1.3,6,["#ffe36b","#ffffff"],2.6,.1),_.time<i.cd)return;i.cd=_.time+1.1;let t=!i.met&&Jt.n<mo;i.met=!0,he(.36,()=>{i.openT=1,i.shut=_.time+(t?1.9:1),i.sv+=3,Z.sfx("giggle",t?7:5);let e=t?7:2;for(let n=0;n<e;n++)he(n*.13,()=>{i.on&&(t?Fm(i,n):Sn((i.kind+n)%mn,i.x,1.3,i.z+1.4,B(-.8,1.6),B(5,6.5),B(2,3),{auto:1.2}))})})}function Fm(i,t){if(Jt.n>=mo)return;let e=new Ot(t%7<4?i.color:Mn(Is)).lerp(Zc,.12),n=Jt.add(i.x,.62,i.z+1.1,e,{live:!0,d:.95,h:2.5,done:s=>{Z.sfx("drop",s.i%5),Oe("dot",s.x,.15,s.z,4,["#ffffff","#ffd0e2"],1.6,.06)}});n&&(Om(n),Z.sfx("pop"))}var iM=()=>Jt.n>mo;function Om(i){let[t,e]=tm(i.i,1.7,it.x-1.3,iM());i.tx=t,i.tz=e+qn(t)}function sM(){if(_.time<Je.cd)return;Je.cd=_.time+.22,Je.sv+=3,Je.kv+=5,Je.joy=1.2;let i=-1,t=1e9;for(let n=pn.length-1;n>=0;n--){let s=tn.list.reduce((r,a)=>r+(Xr(a.k)===Xr(pn[n].k)?10:0)+(a.k===pn[n].k?1:0),0);s<t&&(t=s,i=n)}let e=i<0?null:pn.splice(i,1)[0];Z.sfx("whoosh"),e?(ar[e.k]--,e.st="pay",e.t=0,e.fx=it.x,e.fy=1.9,e.fz=it.z,e.s=1,it.sqv-=1.6):he(.3,()=>Bm(B(mn)|0))}function Bm(i){Je.kv+=5,Je.joy=1.4,Z.sfx("boing",2),Z.sfx("join");let t=tn.list.filter(s=>s.own===it).length,e=_.line.find(s=>!s.bal)||(t<3&&tn.list.length<tn.max?it:null);if(tn.list.length>=tn.max){Oe("heart",Je.x,2.4,Je.z+1,8,ui,3,.12);return}let n={k:i,c:new Ot(Ci[i]).lerp(Zc,.1),x:Je.x+.7,y:2.3,z:Je.z+1,vx:0,vy:0,vz:0,hx:0,hy:0,hz:0,sc:.1,tsc:.92,sq:0,sv:0,own:e,slot:t,st:e?"hold":"away",ph:B(rt),t:0,cd:0};e&&e!==it&&(e.bal=n,he(.7,()=>{e.bal===n&&(e.jump(4.6),e.happy=1.4,Z.sfx("giggle",e.kind),Oe("heart",e.x,e.h+.3,e.z+.3,5,["#ff7fae","#ffffff"],2,.1))})),tn.list.push(n),Oe("star",n.x,n.y,n.z,7,[Ci[i],"#ffffff"],2.6,.1)}var dm=[[-6.6,9.4],[6.6,9.4],[-4.1,11.7],[4.1,11.7],[-7.9,12],[7.9,12],[-1.95,12.9],[1.95,12.9],[-6.1,13.1],[6.1,13.1],[-8.4,7.4],[8.4,7.4],[8.9,9.8],[-3.9,13.6],[3.9,13.6],[0,14]];function rM(){tn.list.forEach((i,t)=>he(1.1+t*.16,()=>{i.own&&i.own!==it&&(i.own.bal=null),i.own=null,i.st="sky",i.slot=t,i.tsc=1.55,i.vy+=3,Z.sfx("drop",t%6)}))}function aM(i){for(let t of tn.list){t.t+=i,t.sc=ie(t.sc,t.tsc,5,i),t.sv+=(-t.sq*150-t.sv*7)*i,t.sq+=t.sv*i;let e,n,s,r=34,a=6.2;if(t.st==="hold"){let o=t.own;if(o===it)t.hx=it.x-.85,t.hy=1.05+yn(it.x),t.hz=it.z,e=it.x-.55+t.slot*.5,n=2.75+t.slot%2*.42+yn(it.x),s=it.z-.35;else{let l=o.rig.aL;l.updateWorldMatrix(!0,!1),ke.set(0,-.3,0).applyMatrix4(l.matrixWorld),t.hx=ke.x,t.hy=ke.y,t.hz=ke.z,e=o.x-.34*o.scale,n=o.y+o.ground+o.jy*.6+o.h+.3+o.slot%2*.24,s=o.z-.32}}else if(t.st==="sky"){let o=dm[t.slot%dm.length];e=Zt+o[0]+Math.sin(_.time*.5+t.ph)*.22,n=o[1]-.5+Math.sin(_.time*.8+t.ph)*.2,s=-8.4,r=3.2,a=2.6,t.hx=t.x+Math.sin(_.time*1.4+t.ph)*.12,t.hy=t.y-1,t.hz=t.z}else e=t.x+Math.sin(t.t*2+t.ph),n=t.y+3,s=t.z-.5,r=6,a=3,t.hx=t.x,t.hy=t.y-.8,t.hz=t.z;t.vx+=((e-t.x)*r-t.vx*a)*i,t.vy+=((n-t.y)*r-t.vy*a)*i,t.vz+=((s-t.z)*r-t.vz*a)*i,t.x+=t.vx*i,t.y+=t.vy*i,t.z+=t.vz*i}tn.list=tn.list.filter(t=>!t.pop&&t.y<21),tn.draw(_.time)}function zm(i,t){let e=null,n=1;for(let s of tn.list){let[r,a]=fe(s.x,s.y+.43*s.sc,s.z),o=.42*s.sc*cr(s.z)+11,l=Math.hypot(i-r,t-a)/o;l<n&&(n=l,e=s)}return e}function km(i){if(i.sv+=5,i.vy+=4,i.st==="sky"||i.st==="away"){i.pop=!0,Z.sfx("pop"),lr(i.k,i.x,i.y+.6,i.z-1.5,1.05);for(let e=0;e<4;e++)Sn(i.k,i.x+B(-.6,.6),i.y,1.5,B(-1.5,2),B(0,2),0,{auto:B(1.5,2.2)});return}if(Z.sfx("boing",2),_.time<i.cd)return;i.cd=_.time+.45;let t=i.own;t===it?it.sqv-=3:t&&(t.jump(4.4),t.happy=.8),Oe("star",i.x,i.y+.4,i.z+.3,6,[Ci[i.k],"#ffffff"],2.8,.1),Sn(i.k,i.x,i.y+.3,i.z+.3,B(-.6,.8),3,.6,{auto:.9})}var oM=()=>["greet","gate","party","bloom","free","leave"].includes(_.phase)||_.phase==="arrive"&&_.t>3.4;function lM(i,t){let e=Jt.list,n=oM();if(Jt.rings=0,!e.length){Jt.draw(Z.beat,0);for(let r of qr)Jt.float(...r);qr.length=0,Jt.rings&&(Jt.ring.count=Jt.rings,Jt.ring.visible=!0,Jt.ring.instanceMatrix.needsUpdate=!0);return}if(n){let r=`${Z.party?1:0}|${e.length}`;if(_.kidP!==r&&_.phase!=="leave"){_.kidP=r;let a=Z.party;Jt.settle(em(e.length,Zt,a?[[-7.5,2.8,1.45],[6,6.4,1.7],[3.8,6.9,1.9]]:[[-.25,6.3,1.5],[5.5,6.4,1.7],[3.3,6.9,1.9]]))}}else for(let r of e)Om(r);let s=[];for(let r of[..._.line,..._.hidden,..._.lane])r.rig.root.visible&&(r.st==="plaza"||r.st==="lane"||r.st==="run")&&s.push([r.x,r.z,r.rig.r*r.scale*.85]);if(n&&(s.push([Nt.x,Nt.z,.85],[se.x,se.z,.8],[it.x,it.z,1.1]),Mt&&s.push([Zt,Mt.z,1.35*Mt.s])),Jt.step(i,Z.beat,{speed:n?6.5:5.4,blocks:s,wet:Um,face:n?r=>(Zt-r.x)*.035:()=>.42}),Jt.draw(Z.beat,Z.party?.17:_.phase==="march"||_.phase==="full"?.1:.06),qr.length){for(let r of qr)Jt.float(...r);Jt.ring.count=Jt.rings,Jt.ring.visible=!0,Jt.ring.instanceMatrix.needsUpdate=!0,qr.length=0}}function Ku(i,t){let e=null,n=1;for(let s of Jt.list){if(s.a||!s.vis||s.home)continue;let[r,a]=fe(s.x,s.y+s.jy+jp*.5,s.z),o=.3*cr(s.z)+12,l=Math.hypot(i-r,t-a)/o;l<n&&(n=l,e=s)}return e}function cM(i){if(Jt.jump(i,5.4),Z.sfx("giggle",8),_.time<(_.waveT||0))return;_.waveT=_.time+.55;let t=0;Jt.list.filter(n=>!n.home).map(n=>[Math.hypot(n.x-i.x,n.z-i.z),n]).sort((n,s)=>n[0]-s[0]).forEach(([n,s],r)=>he(n*.085,()=>{Jt.jump(s,4.2),r%4===0&&t++<9&&(Sn((s.i+r)%mn,s.x,.6,s.z,B(-.5,.7),B(4.5,6),B(-.3,.3),{auto:B(.5,.8)}),Z.sfx("drop",r%6))}));for(let n of[..._.line,..._.hidden,Nt,se])he(.05+Math.hypot(n.x-i.x,n.z-i.z)*.085,()=>{n.st!=="arc"&&n.st!=="hold"&&(n.jump(3.4),n.happy=Math.max(n.happy,.5))})}function hM(i,t){if(!Le.on||_.arrive>.1)return!1;Jr.set(i/Dn*2-1,1-t/Nn*2),Yi.setFromCamera(Jr,Ke);let e=Yi.ray.origin,n=Yi.ray.direction;if(n.y>-.01)return!1;let s=-e.y/n.y,r=e.x+n.x*s,a=e.z+n.z*s;if(a<-34||Hu(r-Le.x,a)<.4)return!1;Z.sfx("splash"),Oe("dot",r,.15,a,12,["#ffd3e2","#ffffff","#ffb0cd"],3.4,.12,.8,-9);for(let o of[5,0])Sn(o,r+B(-.3,.3),.3,a,B(-.5,.8)+1,B(5.5,7),ht(-a*.5,-2,3),{auto:1.4});for(let o of Jt.list)o.wet>.3&&he(Math.hypot(o.x-r,o.z-a)*.1,()=>Jt.jump(o,3));return!0}var go=i=>(Fe.set(i.x,i.y,i.z),vt.root.localToWorld(Fe),[Fe.x,Fe.y,Fe.z]);function uM(){for(let t of tn.list)t.st="away",t.own=null;vt.root.updateWorldMatrix(!0,!1);let i=vt.wins.slice();Jt.list.forEach((t,e)=>{let n=1e9,s=null;for(let a of i){let o=Math.hypot(Zt+a.x*.86-t.x,a.y*.7);o<n&&(n=o,s=a)}t.a=null,t.jy=t.jv=0;let r=.1+e*.05;if(s){i.splice(i.indexOf(s),1);let[a,o,l]=go(s),c=Math.min(1,s.s*.98);s.kid=t,Jt.arc(t,{x:a,y:o-.42*s.s,z:l-.02,d:1.05,h:2.6,delay:r,done:h=>{h.home=!0,h.size=c,h.yaw=0,Z.sfx("drop",e%6)}})}else Jt.arc(t,{x:Zt+B(-.8,.8),y:.15,z:-6.6,d:.95,h:2.4,delay:r,done:a=>{a.home=!0,a.vis=!1}})})}function $u(i){if(!i||!i.on)return;i.on=!1;let t=vt.wins.filter(r=>!r.on).length;Z.sfx("lamp",t-1),vt.sv+=.8;let[e,n,s]=go(i);for(let r=0;r<6;r++)hn(r%2?"star":"glow",e+B(-.3,.3),n+B(0,.4),s+.4,B(-.3,.3),B(.5,1.1),0,r%2?B(.09,.16):B(.2,.34),Mn(["#fff3c0","#ffd0e6","#d9ccff"]),B(.8,1.4),-.2,.6);i.kid&&(i.kid.asleep=!0,i.kid.sv-=2)}function Vm(i,t,e){if(_.dark)return;let n=1e9,s=null;for(let r of vt.wins)if(r.on){let[a,o,l]=go(r),[c,h]=fe(a,o,l),u=Math.hypot(c-i,h-t);u<n&&(n=u,s=r)}s&&n<(e?34:120)?$u(s):e||(le.rig.root.visible&&nr(i,t,le.x,le.y,le.z,1.7,26)&&(le.jump(4),le.happy=1,s&&$u(s)),Oe("star",...ir(i,t,-2),4,["#fff3c0","#d9ccff"],1.4,.1))}var fM=new Ot("#ffd95e"),dM=new Ot("#7d6cc4");function pM(i){let t=vt.trim.geometry;for(let e of vt.wins){let n=e.on?_.lights?1.18+.1*Math.sin(_.time*3+e.x):1:0;if(Math.abs(n-e.k)<.004)continue;e.k=ie(e.k,n,e.on?6:9,i),hi.copy(dM).lerp(fM,Math.min(1,e.k));let s=t.attributes.color,r=t.attributes.aM;for(let a=e.a;a<e.b;a++)s.setXYZ(a,hi.r,hi.g,hi.b),r.setY(a,.12+.63*e.k);s.needsUpdate=r.needsUpdate=!0,e.kid&&!e.on&&(e.kid.size=Math.min(e.kid.size??1,.25+e.k*.8),e.k<.06&&(e.kid.vis=!1))}}var we={x:-1,d:15.5,y:4.2,py:2.2};function of(i,t){let e=(_.line.length?Bc(_.line.length-1):0)-Yn-.35-2-1.35,n=2.95,s=Math.max((n-e)/2,5.2),r=(n+e)/2,a=Ke.aspect,o=Math.tan(Ke.fov*Math.PI/360),l=Math.max(s/(o*a),13.2),c=4.15+(l-15)*.1,h=c-l*.131+Math.max(0,l-15)*.15,u=_.arrive;if(u>0){let p=_.phase==="party"||_.phase==="bloom"||_.phase==="free"||_.phase==="leave",g=Math.max(28.6,9.4/(o*a));g-=p?.5:0;let v=_.lz=ie(_.lz||0,_.lights&&!_.dark?1:0,1.3,i);g-=4.6*v;let S=7.7+.5*v,b=Math.sin(_.time*.16)*(p?.45:.3);r=dt(r,Zt+b,u),l=dt(l,g,u),c=dt(c,S,u),h=dt(h,S-g*.088+1.1*v,u)}t&&Object.assign(we,{x:r,d:l,y:c,py:h});let d=2.6;we.x=ie(we.x,r,d,i),we.d=ie(we.d,l,d,i),we.y=ie(we.y,c,d,i),we.py=ie(we.py,h,d,i),_.zoom=ie(_.zoom,0,3,i),_.shake=ie(_.shake,0,6,i);let m=_.shake*Math.sin(_.time*60)*.35;Ke.position.set(we.x+.5*(1-u)+Math.sin(_.time*.3)*.12,we.y+m,we.d-_.zoom*.35),Ke.lookAt(we.x,we.py+m*.5,0),Ke.updateMatrixWorld();let f=Ai.sun;f.target.position.set(we.x,0,-2*u),f.position.set(we.x-9,17,13),f.target.updateMatrixWorld()}var or=new Map;function fe(i,t,e){return ke.set(i,t,e).project(Ke),[(ke.x+1)/2*Dn,(1-ke.y)/2*Nn]}var cr=i=>Nn/(2*Math.tan(Ke.fov*Math.PI/360)*Math.max(1,Ke.position.z-i));function Xu(i,t,e,n=1.12){let s=null,r=1;for(let a of e){if(!a.rig.root.visible||a.st==="arc"||a.st==="in")continue;let[o,l]=fe(a.x,a.y+a.jy+a.ground+a.h*.5,a.z),c=cr(a.z),h=(i-o)/(a.rig.r*a.scale*c*n+12),u=(t-l)/(a.h*.5*c*n+12),d=h*h+u*u;d<r&&(r=d,s=a)}return s}function nr(i,t,e,n,s,r,a=14){let[o,l]=fe(e,n,s);return Math.hypot(i-o,t-l)<r*cr(s)+a}function mM(i,t,e){Z.unlock(),_.idle=0,_.touched=!0;let n={x:t,y:e,x0:t,y0:e,t:_.time,mode:"sweep",lx:t,ly:e,ls:_.time};or.set(i,n);let s=_.arrive>.5,r=[..._.line,..._.lane,..._.hidden];if(_.phase==="leave"){n.mode="lamp",_.lights&&Vm(t,e);return}if(_.phase==="leave2")return;if(le.rig.root.visible&&nr(t,e,le.x,le.y,le.z,1.7,26)){Kv();return}if(Mt&&Mt.s>.9)for(let l=0;l<3;l++){let c=Mt.candles[l];if(c.lit&&(c.m.getWorldPosition(Fe),nr(t,e,Fe.x,Fe.y+.9,Fe.z,.42,22))){af(l),n.mode="blow";return}}if(Gm(t,e))return;let o=Xu(t,e,r);if(o&&o.z<0&&Ju(t,e)&&(o=null),o){n.mode="press",n.b=o,o.held=!0,o.happy=.6,Z.sfx("pop");return}if(Xu(t,e,[Nt],1.05)){Em(),n.mode="done";return}if(!Hm(t,e,n,40)){if(Ju(t,e)){Im(),n.mode="done";return}{let l=zm(t,e);if(l){km(l),n.mode="done";return}}if(nr(t,e,it.x,1.2+yn(it.x),it.z,.95*it.scale)||Xu(t,e,[se])){Vv(),n.mode="done";return}{let l=Ku(t,e);if(l){cM(l),n.mode="done";return}}if(_.phase==="gate"){let[l,c]=fe(Zt,3.7,-6),[h,u]=fe(Zt,.1,-6),d=1.45*cr(-6);if(Math.abs(t-l)<d&&e>c-6&&e<u+14){Dm(),n.mode="done";return}}if(!s&&eM(t,e)){n.mode="done";return}if(s){n.mode="throw",Rm(t,e),n.ls=_.time;return}if(_.title>0)for(let l of Us){let[c,h]=lf(l);if(Math.hypot(t-c,e-h)<46){l.v+=4,l.rv+=B(-9,9),Z.sfx("note",l.i%6),Oe("star",l.wx,l.wy,.4,6,ui,2.6,.09),n.mode="letters";return}}for(let l of Ji)if(nr(t,e,l.x,l.y*l.s,l.z,l.r*l.s,6)&&l.m.visible){gM(l),n.mode="done";return}if(Lm(t,e)){n.mode="bow";return}for(let l of rr)if(nr(t,e,l.m.position.x,l.y,l.m.position.z,2.6*l.s*.7,4)){if(l.sv+=6,Z.sfx("boing",2),_.time-l.cd>.8){l.cd=_.time;let c=Qi(),h=c.cx+(t/Dn*2-1)*c.hw*.92;for(let u=0;u<4;u++)he(u*.09,()=>Sn(B(mn)|0,h+B(-.8,.8),7.5,B(-.2,1.4),0,-1,0,{auto:1.7}))}n.mode="done";return}if(hM(t,e)){n.mode="done";return}Oe("star",...ir(t,e,1.5),5,ui,2.2,.08),Z.sfx("note",(1-e/Nn)*6|0)}}function gM(i){if(i.sv+=7,Z.sfx("boing",i.i%3),!(_.time-i.cd<.6)){i.cd=_.time;for(let t=0;t<4;t++)Sn((i.k+t)%mn,i.x+B(-.7,.7),i.y*i.s+B(-.3,.4),i.z+.5,B(-.6,1.8)+(_.run?1.5:0),B(3,6),B(2,4)-i.z*.35,{auto:1.5});Oe("star",i.x,i.y*i.s,i.z+1,6,ui,3,.13)}}var ir=(i,t,e)=>{Jr.set(i/Dn*2-1,1-t/Nn*2),Yi.setFromCamera(Jr,Ke);let n=Yi.ray.origin,s=Yi.ray.direction,r=(e-n.z)/s.z;return[n.x+s.x*r,n.y+s.y*r,e]};function pm(i){let[t,e]=fe(i.x,i.y*i.s,i.z);return t>60&&t<Dn-60?[t,e]:null}function xM(i){return Le.on&&Math.abs(fe(Le.x,0,5)[0]-i)<Dn*.3}function lf(i){return i.m.getWorldPosition(Fe),i.wx=Fe.x,i.wy=Fe.y,fe(Fe.x,Fe.y,Fe.z)}function Gm(i,t){for(let e of si){let[n,s]=fe(e.x,e.y,e.z);if(Math.hypot(n-i,s-t)<44){si.splice(si.indexOf(e),1),Z.sfx("note",e.i%6),Oe("star",e.x,e.y,e.z,10,[e.c,"#ffffff"],3,.11);let r=Sn(e.k,e.x,e.y,e.z,0,2,0,{s:1});return r&&Yc(r,.12),!0}}return!1}function Hm(i,t,e,n=52){let s=0;for(let r of Ri)if((r.st==="air"||r.st==="rest")&&r.t>.12){let[a,o]=fe(r.x,r.y,r.z);Math.hypot(a-i,o-t)<n&&Yc(r,s*.05)&&(s++,Oe("dot",r.x,r.y,r.z,3,Ci[r.k],2,.07))}return s}function _M(i,t,e){let n=or.get(i);if(!n)return;let s=t-n.x,r=e-n.y;n.x=t,n.y=e,_.idle=0;let a=Math.hypot(t-n.x0,e-n.y0);if(n.mode==="lamp"){_.lights&&Vm(t,e,!0);return}if(_.arrive>.5&&_.phase!=="gate"&&_.phase!=="arrive"&&_.phase!=="greet"&&(n.mode==="done"?a>40:n.mode==="press"&&a>95)&&(n.b&&(n.b.held=!1,n.b=null),n.mode="throw",n.lx=t,n.ly=e),n.mode==="throw"){let o=zm(t,e);o&&o!==n.bq&&(n.bq=o,km(o))}if(n.mode==="press"){let o=n.b;a>26&&(o.st==="line"||o.st==="lane")&&_.phase==="march"?(n.mode="drag",o.held=!1,n.from=o.st==="line"?o.slot:-1,n.from>=0?(_.line.splice(n.from,1),sf()):_.lane.splice(_.lane.indexOf(o),1),o.st="hold",o.jy=o.jv=0,o.ax=o.x,_.gap=-1,Z.sfx("giggle",o.kind),o.sqv+=5,n.vx=0):(n.rub=(n.rub||0)+Math.hypot(s,r),n.rub>60&&(n.rub=0,o.happy=1,o.sv+=s>0?3:-3,Z.sfx("giggle",o.kind),Oe("heart",o.x,o.h,o.z+.3,3,"#ff8fb8",1.8,.1)))}if(n.mode==="drag"&&(n.vx=s),n.mode==="bow"||n.mode==="sweep"&&_.arrive<.5){let o=Math.hypot(s,r),l=Math.max(1,Math.ceil(o/26));for(let c=1;c<=l;c++)Lm(t-s*(1-c/l),e-r*(1-c/l))}if(n.mode==="sweep"||n.mode==="letters"||n.mode==="done"){n.mode;let o=Math.hypot(t-n.lx,e-n.ly);if(o>16){if(n.lx=t,n.ly=e,Hm(t,e,n),Gm(t,e),o>0){let[l,c,h]=ir(t,e,2.4);hn("star",l,c,h,B(-.4,.4),B(-.2,.6),0,B(.05,.1),Mn(ui),.6,-1.5)}for(let l of ps)if(!l.t){let[c,h]=fe(l.x,.5,l.z);Math.hypot(c-t,h-e)<44&&yM(l)}if(n.mode==="letters")for(let l of Us){let[c,h]=lf(l);Math.hypot(t-c,e-h)<44&&Math.abs(l.v)<1&&(l.v+=4,l.rv+=B(-8,8),Z.sfx("note",l.i%6))}}}if((n.mode==="blow"||n.mode==="throw")&&Mt&&Mt.s>.9)for(let o=0;o<3;o++){let l=Mt.candles[o];l.lit&&(l.m.getWorldPosition(Fe),nr(t,e,Fe.x,Fe.y+.9,Fe.z,.4,12)&&af(o))}n.mode==="throw"&&Math.hypot(t-n.lx,e-n.ly)>34&&_.time-n.ls>.11&&(n.lx=t,n.ly=e,n.ls=_.time,Rm(t,e))}function yM(i){i.t=1,Z.sfx("note",i.i%5),Oe("star",i.x,.8,i.z,4,ui,2,.08),Math.random()<.4&&Sn(B(mn)|0,i.x,.7,i.z,0,5,0,{auto:.8})}function cf(i,t){let e=or.get(i);if(!e)return;or.delete(i);let n=e.b;if(n&&(n.held=!1,e.mode==="press"&&!t&&(n.st==="lane"?_.phase==="march"&&_.line.length<Zr?Wu(n):hm(n):(n.st==="line"||n.st==="plaza")&&(hm(n),_.bloom&&Im(Zi.some(s=>s.b===n)&&Ju(e.x,e.y)?void 0:n))),e.mode==="drag")){let s=_.gap>=0?_.gap:e.from;_.gap=-1,s>=0&&_.line.length<Zr&&_.phase==="march"?(e.from>=0&&(n.wasIn=!0),Wu(n,s)):e.from>=0?Wu(n,e.from):(n.st="lane",n.jy=n.y,n.y=0,n.z=n.tz,n.jv=0,_.lane.push(n))}}var Wm=i=>{let t=sr.getBoundingClientRect();return[i.clientX-t.left,i.clientY-t.top]};sr.addEventListener("pointerdown",i=>{i.preventDefault();try{sr.setPointerCapture(i.pointerId)}catch{}mM(i.pointerId,...Wm(i))});sr.addEventListener("pointermove",i=>{i.preventDefault(),_M(i.pointerId,...Wm(i))});sr.addEventListener("pointerup",i=>{i.preventDefault(),Z.unlock(),cf(i.pointerId,!1)});for(let i of["pointercancel","lostpointercapture"])sr.addEventListener(i,t=>cf(t.pointerId,i==="pointercancel"));for(let i of["touchstart","touchmove","touchend","gesturestart","gesturechange","contextmenu","dblclick","selectstart"])document.addEventListener(i,t=>{t.cancelable&&t.preventDefault(),i==="touchend"&&Z.unlock()},{passive:!1});document.addEventListener("visibilitychange",()=>{if(document.hidden){for(let i of[...or.keys()])cf(i,!0);Z.ctx&&Z.ctx.suspend().catch(()=>{})}else Z.ctx&&(Z.ctx.resume().catch(()=>{}),Yr=0)});function vM(i){let t=(i%8+8)%8,e=_.run>.5;if(e)for(let s=-1;s<_.line.length+2;s++)kc[(s+60)%60]=1;Le.on&&e&&[Nt,..._.line].filter(r=>yn(r.x)>.06).length&&Z.sfx("plank",i);let n=_.line[t];if(n&&(n.st==="line"||n.st==="plaza")&&_.phase!=="arrive"&&(n.sing=.42,n.jump(_.phase==="party"||_.phase==="bloom"?4.4:3.6),(!Z.party||i%2===0)&&Uv(n,t)),i%4===3&&_.line.length>=6&&e)for(let s of _.line)s.st==="line"&&(s.spin=rt);if(Z.party){let s=i%8;for(let r of[..._.line,..._.hidden])r.st==="plaza"&&(s===3&&(r.spin=rt),s===7&&r.jump(6.2));if(s===7){Nt.jump(4),se.jump(4);for(let r of Jt.list)he(.04*(r.x-Zt+9),()=>Jt.jump(r,4.4))}vt.sv+=s%2?.5:.9,_.bloom&&i%2===0&&(vt.sv+=1.2),Mt&&(Mt.sv-=.9)}if(_.phase==="free"&&i%6===0&&lr(i/6%mn|0,Zt+B(-9,9),B(9,14),-15,B(.7,1.1)),i%2===0)for(let s of Ji)_.line.length>=2&&(s.sv+=.4+_.line.length*.12);for(let s of _.lane)s.st==="lane"&&Math.random()<.3&&s.jump(B(3,5));it.sqv-=.5}function Xm(i,t){_.time+=i,_.t+=i,_.idle+=i;let e=Z.beat;Z.update(t??i);let n=ht(Z.beat-e,0,1.2),s=Math.floor(Z.beat);s!==_.last&&(_.last=s,vM(s));for(let w=lo.length-1;w>=0;w--)if((lo[w].t-=i)<=0){let M=lo[w].f;lo.splice(w,1),M()}Ai.update(i);let r=_.line.length,a=n*Yn*_.run;_.S+=a;let o=0;if(_.phase==="march"&&(_.nextIn-=i,_.nextIn<=0&&_.lane.length<3&&_.pool.length&&r+_.lane.length<10&&(Vc(!1),_.nextIn=3),_.nextAmb-=i,_.nextAmb<0&&_.touched)){_.nextAmb=B(1.3,2.6);let w=Qi();Sn(B(mn)|0,w.cx+w.hw+1,.17,Math.random()<.6?B(1.3,2.3):B(3.2,4.2),0,0,0,{st:"rest",s:1})}if(_.phase==="full"&&_.t>4.1&&!(Le.on&&Le.x>-13&&Le.x<9)&&Jv(),_.phase==="arrive"){let w=ze(0,5.2,_.t);if(_.near=w,o=a*1.1*Math.sin(w*Math.PI),_.arrive=ze(1.4,5.4,_.t),_.t>4.9&&(_.run=ie(_.run,0,5,i)),_.t>3.4&&!_.seated){_.seated=!0;for(let M of[..._.lane])M.st="run",_.hidden.push(M),M.wave=!0,M.tscale=1;for(;_.hidden.length<2&&_.pool.length;){let M=ym(_.pool.shift());M.rig.root.visible=!0,M.x=Qi().cx+Qi().hw+2,M.z=1,M.y=0,M.st="run",M.scale=M.tscale=1,M.jy=M.jv=0,_.hidden.push(M)}_.lane=[],_.hidden.forEach((M,R)=>{M.tx=Zt+(R%2?.75:-.75),M.tz=-5,M.tyaw=0,M.go=3.2})}_.t>5.6&&(_.phase="greet",_.t=0,_.run=0)}if(_.phase==="greet"){if(_.run=0,_.t>.9&&!_.slip){_.slip=!0,vt.openT=.62,Z.sfx("drop");for(let w of _.hidden)w.jump(4.5),w.happy=1;Z.sfx("giggle",4)}if(_.t>1.6&&_.slip===!0&&(_.slip=2,_.hidden.forEach((w,M)=>{w.tz=-7.5,w.tx=Zt+(M%2?.5:-.5),w.tyaw=0,w.go=5})),_.t>2.9&&_.slip===2&&(_.slip=3,vt.openT=0,he(.35,()=>{Z.sfx("knock"),vt.rattle=.7,vt.sv+=1.5})),_.t>3.6){for(let w of _.hidden)w.st="in";_.phase="gate",_.t=0,_.idle=2}}if(_.phase==="gate"&&(Math.floor(_.t/3.2)!==_.tk&&(_.tk=Math.floor(_.t/3.2),_.tk&&(Z.sfx("inside"),vt.rattle=.55,he(.5,()=>Z.sfx("giggle",5)))),_.idle>24&&(_.idle=12,Em(),Dm())),_.phase==="party"&&Mt&&(Mt.z=ie(Mt.z,.1,1.7,i),Mt.s=ie(Mt.s,1.32,1.9,i)),_.phase==="party"&&_.idle>30&&_.t>45){let w=Mt.candles.findIndex(M=>M.lit);w>=0&&(af(w),_.idle=24)}if(_.phase==="bloom"&&_.t>7&&(_.phase="free",_.t=0,le.rig.root.visible=!0,le.st="on",le.x=Zt-11.9,le.y=-3,le.z=-13,le.scale=le.tscale=1.45,le.tyaw=le.yaw=.25),(_.phase==="free"||_.phase==="leave")&&(le.y=ie(le.y,_.phase==="leave"?8.6:7.6,1.5,i)),_.phase==="leave"){if(_.t>3.5&&!_.bedShut&&(_.bedShut=!0,vt.openT=0,he(.3,()=>{Z.sfx("knock"),vt.sv+=2;for(let R=0;R<14;R++)hn(R%2?"heart":"star",Zt+B(-5,5),B(3,9),-4.6,0,B(.5,1.1),0,B(.14,.26),Mn(["#ffd0e6","#fff3c0","#d9ccff"]),B(1.2,1.9),0,.4)})),_.t>4.1&&!_.lights&&(_.lights=_.time,_.idle=0,_.lampT=0,Z.night=!0),_.lights&&!_.dark){let R=vt.wins.filter(D=>D.on);if(R.length)_.idle>6&&_.time>_.lampT&&(_.lampT=_.time+.75,$u(R[R.length-1]));else{_.dark=_.time+1.7,Z.sfx("moon"),le.happy=3;for(let D=0;D<26;D++)he(D*.05,()=>hn(D%3?"star":"glow",Zt+B(-9,9),B(8,13.4),-10,0,.15,0,B(.1,.24),Mn(["#fff3c0","#ffd0e6","#d9ccff"]),B(1.2,2.2),0,.4))}}let w=_.dark?_.time-_.dark:-1,M=dt(-24,24,ze(.1,2.1,w));cs.visible=w>0,cs.position.x=M<-1?Math.min(0,M):M,w>1.1&&!_.swapped&&(_.swapped=!0,Nm(!1),_.phase="leave2",_.t=2.1)}_.phase==="leave2"&&(cs.visible=!0,cs.position.x=dt(0,34,ze(2.25,3.4,_.t)),_.t>3.4&&(cs.visible=!1,_.swapped=!1,_.phase="march",_.t=0)),_.phase==="march"&&_.seated&&(_.seated=!1,_.slip=!1,_.tk=0);let l=r/Zr*(_.arrive||_.phase!=="arrive",1);_.camP=ie(_.camP,_.phase==="march"||_.phase==="full"||_.phase==="leave2"?l:1,1.4,i);let c=_.near=_.phase==="march"||_.phase==="full"||_.phase==="leave2"?0:_.phase==="arrive"?_.near:1,h=_.camP,u=dt(dt(we.x+11.5,we.x+7.5,h),Zt,c),d=dt(dt(-74,-50,h),0,1-(1-c)**1.6),m=dt(dt(.72,.92,h),1,c);ri.position.set(u,dt(1.1,0,ze(.5,1,c)),d),ri.scale.setScalar(m),ho.visible=c<.9,ho.position.y=dt(-3.6,-6,c),Wc.visible=c>.05,Wc.position.y=-ri.position.y/m,vt.sv+=(-vt.sq*120-vt.sv*7)*i,vt.sq+=vt.sv*i;let f=vt.sq*.02+(_.bloom?Math.abs(Math.sin(Z.beat*Math.PI))*.035:0);vt.root.scale.set(.86*(1-f*.5),.86*(1+f),.86),vt.root.rotation.z=_.bloom?Math.sin(Z.beat*Math.PI)*.014:0,vt.rattle=Math.max(0,vt.rattle-i*2.4),vt.open=ie(vt.open,vt.openT>0?vt.openT:vt.openT+(_.phase==="gate"?_.knocks*.07:0),vt.openT===1?5:9,i);let x=Math.sin(_.time*55)*vt.rattle*.06;vt.doors[0].rotation.y=-vt.open*1.95+x,vt.doors[1].rotation.y=vt.open*1.95-x,vt.room.visible=c>.5,Hv(i),Ln.position.set(dt(u-3,Zt,c),dt(-4.2,-3,c),-92),Ln.scale.setScalar(dt(1,1.95,c)),Ln.scale.x*=dt(1,1.05,c),Ns.forEach((w,M)=>{w.on&&w.k<1&&(w.k=Math.min(1,w.k+i*.62),w.m.geometry.setDrawRange(0,Math.floor(ze(0,1,w.k)*90)*48)),w.on&&(w.m.material.opacity=.9+.1*Math.sin(Z.beat*Math.PI+M*.5)),w.p>0&&(w.p=Math.max(0,w.p-i*1.6),w.m.material.color.set(w.col).lerp(Zc,w.p*.6))});let p=_.S/Yn,g=p-Math.floor(p),v=Math.floor(p),S=Qi(),b=Math.floor((S.cx-S.hw-2)/Yn);for(let w=0;w<30;w++){let M=(b+w-g+1)*Yn,R=((v+b+w+1)%4+4)%4,D=qn(M),L=1;if(c>0){let V=Math.hypot(M-u,D-d);L=ht((V-9.4)/1.4)*(1-ze(.55,.85,c))}let U=Math.round(-M/Yn),k=_.run>.5&&U>=-1&&U<58?kc[(U+59)%60]:0,q=U>=0&&U<=r+3?1:0;de.position.set(M,.02+yn(M)-k*q*.055-(1-L)*.4,D),de.rotation.set(0,-Math.atan((qn(M+.1)-qn(M-.1))/.2)*.9,Math.atan((yn(M+.1)-yn(M-.1))/.2)),de.scale.set(L||1e-4,L||1e-4,L||1e-4),de.updateMatrix(),ci.setMatrixAt(w,de.matrix),hi.copy(vm[R]),q&&hi.lerp(Zc,k*.55),ci.setColorAt(w,hi)}for(let w=0;w<60;w++)kc[w]=Math.max(0,kc[w]-i*3.2);ci.instanceMatrix.needsUpdate=!0,ci.instanceColor.needsUpdate=!0,ci.visible=c<.86;let P=(w,M)=>{let R=S.hw*(we.d-w.z)/we.d+M;return w.x-=a,w.z+=o,w.x<S.cx-R?(w.x+=R*2,!0):(w.x>S.cx+R+1&&(w.x-=R*2),!1)};tM(i,a,o,c);let C=(w,M=0)=>Le.on?ht((Math.abs(w.x-Le.x)-2.55-M)*2.5):1,y=(w,M)=>C(w,M)*E(w),E=w=>c>0?ht((Math.hypot(w.x-u,w.z-d)-10)/2)*(w.z>5.5&&c>.3?0:1)*(w.z>d-12&&Math.abs(w.x-u)<9&&c>.6?0:1):1;for(let w=0;w<ju;w++){let M=tf[w];P(M,1)&&!o&&(M.z=Sm(w)),M.z>12&&(M.z-=27),de.position.set(M.x,.035,M.z),de.rotation.set(0,M.a,0),de.scale.setScalar(M.s*y(M)+1e-4),de.updateMatrix(),Ds.setMatrixAt(w,de.matrix)}Ds.instanceMatrix.needsUpdate=!0;for(let w of ps){P(w,1)&&(w.t=0,w.b=0),w.z>12&&(w.z-=25),w.v+=((w.t-w.b)*120-w.v*11)*i,w.b+=w.v*i;let M=w.s*(.5+w.b*.62)*y(w);de.position.set(w.x,0,w.z),de.rotation.set(0,Math.sin(w.w)*.3+w.b*0,Math.sin(Z.beat*Math.PI+w.w)*(.06+r*.012)),de.scale.set(M+1e-4,M*(1+Math.sin(Z.beat*rt)*.03)+1e-4,M+1e-4),de.updateMatrix(),Qu[w.k].setMatrixAt(w.i,de.matrix)}for(let w of Qu)w.instanceMatrix.needsUpdate=!0;for(let w of Ji){P(w,2.4)&&!o&&(w.z=Ei.some(D=>D.on&&D!==Le&&Math.abs(D.x-w.x)<3.1)?B(-12.5,-9):B(-11.5,-4.4),w.s=B(.9,1.22)),w.z>8&&(w.z=-26),w.sv+=(-w.sq*110-w.sv*5)*i,w.sq+=w.sv*i;let M=y(w,.8);w.m.visible=M>.01;let R=w.sq*.055;w.m.position.set(w.x,0,w.z),w.m.scale.set(w.s*M*(1-R*.5),w.s*M*(1+R),w.s*M*(1-R*.5)),w.m.rotation.z=Math.sin(Z.beat*Math.PI+w.i)*.02*Math.min(4,r)*.5}for(let w of Hc)w.x-=a*w.par,w.x<-62&&(w.x+=118),w.m.position.x=w.x+we.x+5,w.par<.125?w.m.position.y=w.y:w.m.position.y=w.y-c*0,w.m.visible=!(c>.4&&Math.abs(w.m.position.x-Zt)<13&&w.z>-60);for(let w of rr){w.y=w.y0-3.6*(1-ze(0,1,_.arrive)),w.m.position.y=w.y,w.x-=i*.12+a*.02,w.x<-52&&(w.x+=100),w.sv+=(-w.sq*80-w.sv*4)*i,w.sq+=w.sv*i;let M=w.sq*.05;w.m.position.x=w.x+we.x,w.m.scale.set(w.s*(1-M),w.s*(1+M),w.s)}if(_.title>0){_.title<1&&(_.title=Math.max(0,_.title-i*.55));let w=Math.min(S.hw*1.66,13.5),M=w/Iv;Qr.position.set(S.cx+.15,we.py+we.d*Math.tan(Ke.fov*Math.PI/360)*.67,0),Qr.scale.setScalar(M);for(let R of Us){R.v+=(-R.y*90-R.v*6)*i,R.y+=R.v*i,R.rv+=(-R.rz*70-R.rv*5)*i,R.rz+=R.rv*i;let D=_.title<1?ze(0,.35,(1-_.title)*1.35-R.i*.06):0;R.m.position.set(R.x,R.y*.12+Math.sin(Z.beat*Math.PI-R.i*.55)*.05+D*5,0),R.m.rotation.set(0,Math.sin(Z.beat*Math.PI*.5-R.i*.4)*.1,R.rz*.3+D*1.4+Math.sin(R.i*2.1)*.06)}_.title<=0&&pe.remove(Qr)}MM(i,r,c),lM(i,c),aM(i),pM(i),SM(i,a),bM(i,a),wM(i),of(i)}var Zc=new Ot("#fffbe0"),mm=i=>(i-=.3*Math.sin(i),[Zt+.3+Math.sin(i)*5.7,.9+Math.cos(i)*3.6,.5*Math.cos(i)]);function MM(i,t,e){let n=_.phase==="greet"||_.phase==="gate"||_.phase==="party"||_.phase==="bloom"||_.phase==="free"||_.phase==="leave"||_.phase==="arrive"&&_.t>3.4,s=Z.beat,r=Z.party?4:Math.min(3,t>>1),a=Yn,o=Z.party&&_.t>2.6||_.phase==="bloom"||_.phase==="free"||_.phase==="leave";o?_.ringA=(_.ringA||0)+i*.21:_.ringA=0,_.phase==="leave"&&[..._.line,..._.hidden].forEach((f,x)=>{f.st==="bed"&&$v(f,x,i,s)});for(let f of _.line)if(f.st!=="bed"){if(f.st==="arc"){f.arcT+=i/f.arcD;let x=ht(f.arcT),p=Bc(f.slot),g=qn(p);f.x=dt(f.ax,p,x),f.z=dt(f.az,g,x),f.y=dt(f.ay,0,x)+Math.sin(x*Math.PI)*(f.arcH||2.1),f.yaw+=i*9,f.ground=(.12+yn(p))*x,x>=1&&(f.yaw=.5,Ov(f))}else if(f.st==="line"&&!n){let x=f.slot;_.gap>=0&&x>=_.gap&&x++,f.tx=Bc(x),f.x=ie(f.x,f.tx,9,i),f.z=qn(f.x),f.ground=.12+yn(f.x),f.tyaw=.5}else if(n){f.st!=="plaza"&&(f.st="plaza",f.go=3);let x,p;if(o){let g=_.line.length+_.hidden.length,[v,S,b]=mm(f.slot/g*rt+Math.PI+_.ringA);x=v,p=S,f.tyaw=b}else[x,p]=Zv(f.slot),f.tyaw=(Zt-x)*.035;f.tscale=1.22,f.x=ie(f.x,x,o?2.2:3,i),f.z=ie(f.z,p,o?2.2:3,i),f.ground=ie(f.ground,.1,5,i),f.wave=_.phase==="greet"||_.phase==="leave"}f.update(i,s,n&&!Z.party?1:r,n?0:1,a)}_.hidden.forEach((f,x)=>{if(f.st!=="bed"){if(f.st==="run"||f.st==="in"){let p=f.tx-f.x,g=f.tz-f.z,v=Math.hypot(p,g),S=Math.min(v,(f.st==="in"?4:5.6)*i);v>.01&&(f.x+=p/v*S,f.z+=g/v*S),v>.5&&f.st==="run"?f.tyaw=Math.atan2(p,g)*.6:f.tyaw=0,f.ground=.1,f.wave=!0}else if(f.st==="arc"){f.arcT+=i/f.arcD;let p=ht(f.arcT);f.x=dt(f.ax,f.tx,p),f.z=dt(f.az,f.tz,p),f.y=Math.sin(p*Math.PI)*f.arcH,f.yaw+=i*8,p>=1&&(f.st="plaza",f.y=0,f.squash(4),f.yaw=0)}else if(f.st==="plaza"){let p=f.tx,g=f.tz;if(o){let v=_.line.length+_.hidden.length,[S,b,P]=mm((_.line.length+x)/v*rt+Math.PI+_.ringA);p=S,g=b,f.tyaw=P}f.x=ie(f.x,p,2.2,i),f.z=ie(f.z,g,2.2,i)}f.update(i,s,f.st==="run"?0:Z.party?4:1,f.st==="run"?1:0,a)}});for(let f of _.lane){let x=Qi();f.tx=x.cx+x.hw*Qc[f.spot].f,f.tz=gm[Qc[f.spot].z];let p=f.tx-f.x;f.x+=ht(p,-4.6*i,4.6*i),f.z=ie(f.z,f.tz,5,i),f.y=0;{let g=Um(f.x,f.z);f.ground=g*(.08+Math.sin(_.time*2.2+f.phase)*.05),g>.05&&qr.push([f.x,f.ground+.1,f.z,2.1*(.4+.6*g)])}f.tyaw=Math.abs(p)>.6?p>0?.9:-.9:Math.sin(_.time*.7+f.phase)*.15+.12,f.wave=Math.abs(p)<.6,f.armT=f.wave?.82:0,f.update(i,s,Math.abs(p)>.6?0:1,0,a)}for(let f of or.values())if(f.mode==="drag"){let x=f.b,[p,g]=ir(f.x,f.y+40,1.7);x.x=ie(x.x,p,18,i),x.y=ie(x.y,Math.max(.15,g-x.h*.72),18,i),x.z=ie(x.z,1.7,12,i),x.ground=0,x.sv+=ht(-f.vx*.22,-4,4),x.swing=ht(x.swing,-.55,.55),f.vx*=.6,x.tyaw=0;let[,v]=fe(0,.5,0),S=g>4.6&&f.y<Nn*.22;_.gap=!S&&x.x<2.4&&_.line.length<Zr?ht(Math.round(-x.x/Yn-.6),0,_.line.length):-1,x.update(i,s,0,0,a)}let l=Z.party||_.phase==="leave";n?(Nt.tx=Zt-(l?7.5:.25),Nt.tz=l?2.8:6.3,Nt.tyaw=l?.22:.05,se.tx=Zt+(l?6:5.5),se.tz=6.4,se.tyaw=.55,it.tx=Zt+(l?3.8:3.3),it.tz=6.9,Nt.tscale=1.12,se.tscale=1.12,_.phase==="leave"&&_.t>1.2&&(Nt.tx=Zt,Nt.tz=_.t>2.7?-8.4:-5,Nt.tyaw=0,Nt.rig.root.visible=Nt.z>-7.4,se.happy=.3)):(Nt.tz=qn(.4),se.tx=Bc(_.line.length+(_.gap>=0?1:0))-.35,se.tz=qn(se.tx),se.tyaw=1.12,it.tx=se.tx-2,it.tz=qn(it.tx));let c=n?2.6:5;Nt.x=ie(Nt.x,Nt.tx,c,i),Nt.z=ie(Nt.z,Nt.tz,c,i),se.x=ie(se.x,se.tx,c,i),se.z=ie(se.z,se.tz,c,i);let h=it.x;it.x=ie(it.x,it.tx,c,i),it.z=ie(it.z,it.tz,c,i),Nt.ground=.12+yn(Nt.x),se.ground=.12+yn(se.x),Nt.sing=Math.max(0,Nt.sing);let u=n?Z.party?2:0:Math.min(1,r);Nt.update(i,s,u,n?0:1,a),se.update(i,s,Z.party?1:0,n?0:1,a);{let f=Nt.rig,x=Nt.armT||Math.max(0,.62+Math.sin(s*Math.PI)*.22);_.wa=ie(_.wa??.6,x,12,i),f.aR.rotation.z=.5+1.75*_.wa,f.aR.rotation.x=-.5,f.wand.rotation.z=-f.aR.rotation.z-.78+Math.sin(s*Math.PI)*.16,f.wand.rotation.x=.5,f.dressMat.color.lerp(_m,1-Math.exp(-6*i)),f.head.rotation.y=-.16+Math.sin(_.time*.9)*.1,f.head.rotation.z=Math.sin(s*Math.PI)*.05;for(let p of f.tails)p.rotation.z=p.userData.g*(.2+Nt.jy*.16+Math.abs(Nt.sq)*.5)+Math.sin(s*Math.PI-.7)*.09,p.rotation.x=Math.sin(s*rt-.5)*.05;if(Math.random()<i*5){let p=rf();hn("glow",p.x,p.y,p.z,0,0,0,.36,"#ffcf5a",.35,0),hn("star",p.x,p.y,p.z,B(-.5,.1)-1*_.run,B(-.3,.5),0,B(.05,.09),Mn(["#ffe36b","#ffffff","#ffb3d1"]),.7,-1)}}{let f=se.rig,x=s*rt,p=n?.22:1;f.legs.forEach((g,v)=>g.rotation.x=Math.sin(x+(v===0||v===3?0:Math.PI))*.42*p),f.head.rotation.y=-.42+Math.sin(_.time*.8+1)*.12,f.head.rotation.x=Math.sin(x)*.06,f.tail.rotation.x=.1+Math.sin(x)*.16,f.tail.rotation.y=Math.sin(x*.5)*.2}it.sqv+=(-it.s*190-it.sqv*11)*i,it.s=ht(it.s+it.sqv*i,-.3,.3),it.scale=ie(it.scale,n?1.15:1,4,i);let d=n?0:Math.abs(Math.sin(s*Math.PI))*.02;it.root.position.set(it.x,.12+d+yn(it.x),it.z),it.root.rotation.z=Math.atan((yn(it.x+.3)-yn(it.x-.3))/.6),it.root.scale.setScalar(it.scale),it.yawT=n?.06:-Math.atan((qn(it.x+.2)-qn(it.x-.2))/.4),it.yaw=ie(it.yaw,it.yawT,6,i),it.root.rotation.y=it.yaw,it.sq.scale.set(1-it.s*.4,1+it.s,1-it.s*.4);let m=(_.run?i/Xn*Yn*_.run:0)+(it.x-h);for(let f of it.wheels)f.rotation.z-=m/.34;if(Mt){Mt.sv+=(-Mt.sq*150-Mt.sv*8)*i,Mt.sq+=Mt.sv*i;let f=Mt.s;Mt.root.position.set(Zt,.1,Mt.z),Mt.root.scale.set(f*(1-Mt.sq*.025),f*(1+Mt.sq*.05),f*(1-Mt.sq*.025)),Mt.root.rotation.y=Math.sin(_.time*.5)*.16;for(let[x,p]of Mt.candles.entries())if(p.f.visible=p.lit,p.lit&&(p.f.scale.set(1.55+Math.sin(_.time*17+x)*.2,1.55+Math.sin(_.time*23+x*2)*.3,1.55),Math.random()<i*5&&(p.m.getWorldPosition(ke),hn("glow",ke.x,ke.y+1,ke.z-.1,0,0,0,.42,"#c8641e",.4,0))),_.bloom){let g=ie(p.m.scale.x,0,5,i);p.m.scale.setScalar(g),p.m.visible=g>.03}for(let x of Mt.parts)x.on&&x.g<1&&(x.g=Math.min(1,x.g+i*3.2),x.m.scale.setScalar(x.g*(1+.35*Math.sin(x.g*Math.PI))))}if(qv(i),le.rig.root.visible){le.x=Zt-11.9+3.1*(_.lz||0),le.update(i,s,0,0,0);let f=le.rig.sq;f.rotation.z=Math.sin(s*Math.PI*.5)*.1,le.rig.eyes.visible=!1,le.rig.happy.visible=!0,le.rig.smile.visible=!le.rig.open.visible,Math.random()<i*1.6&&hn("star",le.x+B(-1.8,1.8),le.y+B(-1.6,1.8),le.z+1,0,.4,0,B(.1,.2),"#fff3c0",1.2,0)}}function SM(i,t){let e=new Array(mn).fill(0),s=_.arrive>.3?[..._.line,..._.hidden,Nt,se]:[..._.line,Nt,se];it.root.updateMatrixWorld();for(let r of Ri){if(r.t+=i,r.s=ie(r.s,r.ts,10,i),r.st==="air"){if(r.vy-=13*i,r.x+=r.vx*i-t*.35,r.y+=r.vy*i,r.z+=r.vz*i,r.a+=r.sa*i,r.b+=r.sb*i,r.vy<0&&r.hits<3&&!r.over){for(let l of s)if(l.st!=="arc"&&Math.abs(r.x-l.x)<.55*l.scale&&Math.abs(r.z-l.z)<.8&&r.y<l.y+l.ground+l.jy+l.h+.1&&r.y>l.h*.6){r.vy=5.4,r.vx=B(-1.4,1.4),r.hits++,l.squash(2.2),l.happy=.7,Z.sfx("boing",r.k%3),Oe("dot",r.x,r.y,r.z,4,Ci[r.k],2,.07),l.kind!==void 0&&_.time-l.popT>.5&&(l.popT=_.time,he(.08,()=>{l.jump(4),ef(l)})),r.auto=Math.min(r.auto??9,r.t+.45);break}}let o=.17+(Math.abs(r.z)<1.1?yn(r.x):0);r.y<o&&(r.y=o,r.over?r.st="gone":r.vy<-2.2?(r.vy*=-.48,r.vx*=.7,r.vz*=.6,Z.sfx("drop",r.k)):(r.vy=0,r.vx*=.4,r.vz*=.4,r.st="rest"))}else if(r.st==="rest"){if(r.x-=t,r.y=.17+(Math.abs(r.z)<1.1?yn(r.x):0)+Math.abs(Math.sin(Z.beat*Math.PI+r.a))*.06,r.b=Math.sin(r.t*1.8)*.55,_.run&&Math.abs(r.z)<1.1&&r.x<.3&&r.t>.3){for(let o of _.line)if(Math.abs(o.x-r.x)<.4){o.happy=.4,Yc(r);break}}r.x<we.x-Qi().hw-2.5&&(r.st="gone")}if(r.auto&&r.t>r.auto&&(r.st==="air"||r.st==="rest")&&Yc(r),r.st==="fly"){let o=r.t/r.d;if(o>0){let l=ht(o),c=l*l*(3-2*l),h=1.35+yn(it.x)+pn.length*.008;r.x=dt(r.fx,it.x,c),r.z=dt(r.fz,it.z,c),r.y=dt(r.fy,h,c)+Math.sin(l*Math.PI)*(1.5+Math.abs(r.fx-it.x)*.12),r.a+=i*9,r.b+=i*7,l>=1&&Lv(r)}}if(r.st==="pay"){let o=ht(r.t/.6),l=o*o*(3-2*o);r.x=dt(r.fx,Je.x,l),r.z=dt(r.fz,Je.z+.7,l),r.y=dt(r.fy,1.9,l)+Math.sin(o*Math.PI)*1.9,r.a+=i*9,o>=1&&(r.st="gone",Bm(r.k))}if(r.st==="shot"){r.t+=0;let o=ht(r.t/r.d),l=1-(1-o)**1.6;r.x=dt(r.fx,r.p.x,l),r.y=dt(r.fy,r.p.y,l)+Math.sin(o*Math.PI)*(r.hit||r.ground?2.2:0),r.z=dt(r.fz,r.p.z,l),r.a+=i*14,r.s=dt(1,r.free?1.7:2.4,o),Math.random()<.7&&hn(r.k===1?"star":"dot",r.x,r.y,r.z,0,0,0,.1,Mn([Ci[r.k],"#ffffff"]),.4,-1),o>=1&&Gv(r)}if(r.st==="gone")continue;let a=e[r.k];if(!(a>=wm)){if(e[r.k]++,r.st==="pile"){let o=it.slots[Math.min(pn.indexOf(r),it.slots.length-1)];de.position.set(o[0],o[1]*(1+it.s)+(it.sqv<0?-it.sqv*.006*o[1]:0),o[2]),de.rotation.set(o[3],o[4],0),de.scale.setScalar(ie(r.s,1,1,0)),de.updateMatrix(),de.matrix.premultiply(it.root.matrixWorld)}else de.position.set(r.x,r.y,r.z),de.rotation.set(r.st==="rest"?.1:r.a,r.b,0),de.scale.setScalar(r.s*(r.st==="rest"?1.35:1.15)),de.updateMatrix();Xc[r.k].setMatrixAt(a,de.matrix)}}Ri.some(r=>r.st==="gone")&&(Ri=Ri.filter(r=>r.st!=="gone")),Xc.forEach((r,a)=>{r.count=e[a],r.instanceMatrix.needsUpdate=!0,r.visible=e[a]>0})}function bM(i,t){for(let n in fs){let{m:s}=fs[n],r=fs[n].a;for(let a of r){a.t+=i;let o=Math.exp(-a.d*i);a.vx*=o,a.vz*=o,a.vy=a.vy*o+a.g*i,a.x+=a.vx*i-t*.3,a.y+=a.vy*i,a.z+=a.vz*i,a.a+=a.w*i}r=fs[n].a=r.filter(a=>a.t<a.l&&a.y>-.5),s.count=r.length,s.visible=r.length>0,r.forEach((a,o)=>{let l=a.s*Math.min(1,a.t*14)*ze(0,.35,1-a.t/a.l);de.position.set(a.x,a.y,a.z),n==="flake"?de.rotation.set(a.a,a.b,a.a*.7):n==="glow"?de.quaternion.copy(Ke.quaternion):de.rotation.set(0,n==="dot"?0:Math.sin(a.a)*.6,n==="heart"?Math.sin(a.a)*.3:a.a*.4),de.scale.setScalar(l+1e-4),de.updateMatrix(),s.setMatrixAt(o,de.matrix),s.setColorAt(o,a.c)}),r.length&&(s.instanceMatrix.needsUpdate=!0,s.instanceColor.needsUpdate=!0)}let e=[0,0];for(let n of si){n.t+=i,n.x+=(n.vx-_.run*.5)*i,n.y+=(1.05-n.t*.12)*i;let s=Math.min(1,n.t*5)*ze(0,.25,1-n.t/n.l)*(_.arrive>.5?1.5:1.15),r=e[n.g]++;de.position.set(n.x+Math.sin(n.t*2.4+n.ph)*.22,n.y,n.z),de.rotation.set(0,Math.sin(n.t*2+n.ph)*.5,Math.sin(n.t*3+n.ph)*.22),de.scale.setScalar(s+1e-4),de.updateMatrix(),co[n.g].setMatrixAt(r,de.matrix),co[n.g].setColorAt(r,hi.set(n.c))}si=si.filter(n=>n.t<n.l),co.forEach((n,s)=>{n.count=e[s],n.visible=e[s]>0,n.instanceMatrix.needsUpdate=!0,n.instanceColor.needsUpdate=!0})}function wM(i){let t=null,e=_.touched?5:1.6;if(_.idle>e&&!or.size&&!(_.phase==="march"&&_.line.length>1&&_.idle%9<4.5&&(!Jt.n||!tn.list.length)&&uo.concat(Je).some(h=>h.on&&Math.abs(h.x-we.x)<5&&(h===Je?!tn.list.length:!h.met)&&(t=[h.x,h===Je?1.8:1.3,h.z+1.6,1.2]))))if(_.phase==="leave"){let h=_.lights&&!_.dark&&vt.wins.find(u=>u.on);if(h){let[u,d,m]=go(h);t=[u,d,m+.5,1.1]}}else if(_.phase==="march"){let h=_.lane.find(u=>u.st==="lane"&&Math.abs(u.tx-u.x)<.7&&u.spot===1)||_.lane.find(u=>Math.abs(u.tx-u.x)<.7);h&&(t=[h.x,h.h*.55,h.z+.7,.9])}else if(_.phase==="gate")t=[Zt,1.9,-5.7,1.5];else if(_.phase==="party"&&Mt&&_.t>5)if(_.shots<6){let h=Math.floor(_.time/2.4)%3;t=[Zt+[-4.6,4.4,-2.7][h],[2.8,6.2,7.6][h],-6,1.5]}else{let h=Mt.candles.find(u=>u.lit);h&&(h.m.getWorldPosition(Fe),t=[Fe.x,Fe.y+.9,Fe.z+.4,.9])}else _.phase==="free"&&Mt&&(_.served||0)<2?t=[Zt,1.5,Mt.z+2,1.3]:_.phase==="free"&&(t=[le.x,le.y,le.z+1.6,1.7]);if(_.ha=ie(_.ha||0,t?1:0,9,i),t&&(_.ht=t),qi.visible=Ls.visible=_.ha>.02,!qi.visible||!_.ht)return;let[n,s,r,a]=_.ht,o=_.time*.95%1,l=o<.28?Math.sin(o/.28*Math.PI):0;qi.position.set(n+.28*a,s-.32*a-l*-.12*a,r+.5-l*.25),qi.rotation.set(-.35-l*.35,0,.32),qi.scale.setScalar(a*.92*_.ha*(1-l*.08)),Ls.position.set(n,s,r+.2);let c=o>.14?(o-.14)/.86:0;Ls.scale.setScalar(a*(.25+c*.75)*_.ha+.001),Ls.material.opacity=(1-c)*.95}function hf(){Dn=innerWidth,Nn=innerHeight;let i=Math.min(devicePixelRatio||1,2),t=Math.sqrt(39e5/(Dn*Nn));_.maxD=Math.min(i,Math.max(1,t)),hs=Math.min(hs===1?_.maxD:hs,_.maxD),In.setPixelRatio(hs),In.setSize(Dn,Nn,!1),Ke.aspect=Dn/Nn,Ke.updateProjectionMatrix()}addEventListener("resize",hf);addEventListener("orientationchange",()=>setTimeout(hf,250));var Yr=0,qu=0,Oc=0;function qm(i){if(requestAnimationFrame(qm),document.hidden||_.stop){Yr=0;return}let t=Yr?Math.min(.5,(i-Yr)/1e3):1/60;if(Yr=i,Xm(Math.min(t,.05),t),In.shadowMap.autoUpdate||(In.shadowMap.needsUpdate=Oc%2===0),In.render(pe,Ke),qu+=t,++Oc===50){let e=qu/Oc*1e3;e>21&&hs>1&&_.time>2?(hs=Math.max(1,hs*.86),In.setPixelRatio(hs),In.setSize(Dn,Nn,!1)):e>24&&_.time>4&&(In.shadowMap.autoUpdate=!1),qu=0,Oc=0}}hf();Nm(!0);for(;pn.length<14;){let i=Sn(pn.length%mn,0,1,0,0,0,0,{s:1});i.st="pile",pn.push(i),ar[i.k]++}_.got=14;of(0,!0);function TM(){let i=new Map,t=(r,a)=>r&&i.set(r,a),e=r=>Ji.filter(a=>a.ty===r&&pe.children.includes(a.m)).length;t(Nt.rig.root,"princess"),t(se.rig.root,"pony"),t(it.root,"wagon");for(let r in ds)t(ds[r].rig.root,"friend");Jt.body.concat(Jt.face).forEach(r=>t(r,"kid")),t(Jt.ring,"float"),tn.meshes.forEach(r=>t(r,"balloon"));for(let r of Ei)t(r.root,r.type);t(ci,"tile"),t(Ds,"sprinkle"),Qu.forEach(r=>t(r,"flower")),Ji.forEach(r=>t(r.m,"item")),Hc.forEach((r,a)=>t(r.m,a<3?"hill":"sundae")),rr.forEach(r=>t(r.m,"cloud")),t(Ln,"band"),t(ri,"castle"),Mt&&(t(Mt.root,"cake"),Mt.parts.forEach(r=>t(r.m,"cake"))),t(le.rig.root,"moon"),t(qi,"hand"),t(Ls,"hand"),t(Qr,"letter"),Xc.forEach(r=>t(r,"sweet")),co.forEach(r=>t(r,"note"));for(let r in fs)t(fs[r].m,"effect");t(Ai.sky,"sky"),t(Ai.sun,"light"),t(Ai.sun.target,"light"),t(Ai.hemi,"light"),t(Ke,"camera"),t(Yu,"ground");let n=pe.children.filter(r=>!i.has(r)).map(r=>`${r.type} ${r.name} (${_.phase})`),s=new Set([...vt.wall.userData.part,...vt.roof.userData.part]);return{unknown:n,count:{princess:+pe.children.includes(Nt.rig.root),friend:Object.values(ds).filter(r=>pe.children.includes(r.rig.root)).length,pony:+pe.children.includes(se.rig.root),kid:Math.max(mo,Jt.n),wagon:+pe.children.includes(it.root),sweet:Xc.length,note:co.length,house:Ei.filter(r=>r.type==="house").length,shop:Ei.filter(r=>r.type==="shop").length,balloon:tn.m.length,river:Ei.filter(r=>r.type==="river").length,bridge:Le.root.children.filter(r=>r===Le.bridge).length,float:+pe.children.includes(Jt.ring),flower:ps.length,tree:e("tree"),lolly:e("lolly"),cane:e("cane"),gumdrops:e("gumdrops"),cloud:rr.length,band:Ns.length,letter:Us.length,tile:ci.count,castle:ri.children.filter(r=>r===vt.root).length,part:s.size,door:vt.doors.length,window:vt.wins.length,sky:+!!Ai.sky,cake:Mt?1:0,candle:Mt?Mt.candles.length:0,plaza:ri.children.filter(r=>r===Wc).length,moon:+pe.children.includes(le.rig.root),hand:+pe.children.includes(qi),sundae:Hc.length-3,hill:3+ri.children.filter(r=>r===ho).length,sprinkle:Ds.count,ground:+pe.children.includes(Yu),curtain:cs.children.length}}}window.__game={census:TM,moonOn:()=>le.rig.root.visible,clouds:rr,fill:()=>{for(let i=0;i<100;i++)Fm(uo[0],i);return Jt.n},crowd:Jt,bal:tn,stops:Ei,kidAt:(i,t)=>{let e=Ku(i,t);return e?e.i:-1},toScreen:(i,t,e)=>fe(i,t,e),roadZ:qn,gl:In,cam:Ke,wagon:it,camS:we,state:()=>({kids:Jt.n,balloons:tn.list.map(i=>[i.k,i.st,i.own===it?"wagon":i.own?i.own.key:null]),lamps:vt.wins.filter(i=>i.on).length,stops:Ei.filter(i=>i.on).map(i=>[i.type,+i.x.toFixed(1)]),phase:_.phase,t:+_.t.toFixed(2),line:_.line.map(i=>i.key),lane:_.lane.map(i=>i.key),hidden:_.hidden.map(i=>i.key),pool:_.pool.slice(),pile:pn.length,got:_.got,level:Z.level,party:Z.party,bands:Ns.filter(i=>i.on).length,knocks:_.knocks,served:_.served||0,parts:_.parts.filter(i=>i).length,whole:_.whole,shots:_.shots,blown:_.blown||0,stuck:qc.reduce((i,t)=>i+t.count,0),round:_.round,dress:oo,notes:si.length,sweets:Ri.length,beat:+Z.beat.toFixed(2),dpr:hs,geos:In.info.memory.geometries,texs:In.info.memory.textures,calls:In.info.render.calls,tris:In.info.render.triangles,audio:Z.ctx?Z.ctx.state:"none"}),where:i=>{let t={house:()=>{let n=uo.find(s=>s.on&&Math.abs(s.x-we.x)<5&&!s.met);return n&&fe(n.x,2.6,n.z+1)},shop:()=>Je.on&&Math.abs(Je.x-we.x)<5&&fe(Je.x,2.6,Je.z+.8),river:()=>Le.on&&Math.abs(Le.x-we.x)<7&&fe(Le.x,0,4),kid:()=>{let n=Jt.list.find(s=>!s.a&&s.vis&&!s.home);return n&&fe(n.x,n.y+.25,n.z)},balloon:()=>{let n=tn.list[0];return n&&fe(n.x,n.y+.43*n.sc,n.z)},lamp:()=>{let n=vt.wins.find(s=>s.on);return n&&fe(...go(n))},letter:()=>_.title>0&&lf(Us[2]),flower:()=>{let n=ps.find(s=>{let[r,a]=fe(s.x,.5,s.z);return!s.t&&s.z>4&&r>60&&r<Dn-60&&a<Nn-30});return n&&fe(n.x,.5,n.z)},...Object.fromEntries(["tree","lolly","cane","gumdrops"].map(n=>[n,()=>{let s=Ji.find(r=>r.ty===n&&r.m.visible&&pm(r));return s&&pm(s)}])),ground:()=>{for(let n=100;n<Dn-60;n+=40){let s=Nn*.95;if(!ps.some(r=>{let[a,o]=fe(r.x,.5,r.z);return Math.hypot(a-n,o-s)<90})&&Ku(n,s)==null&&!xM(n))return[n,s]}return null},cloud:()=>{let n=rr.find(a=>{let[o,l]=fe(a.m.position.x,a.y,a.m.position.z);return o>40&&o<Dn-40&&l>-30&&l<Nn*.3});if(!n)return null;let[s,r]=fe(n.m.position.x,n.y,n.m.position.z);return[s,Math.max(r,10)]},sky:()=>[Dn*.13,Nn*.09],part:()=>fe(Zt-4.9,3.1,-7.4),bridge:()=>Le.on&&yn(Nt.x)>.1?fe(Nt.x,1,0):null,bigcake:()=>Mt&&fe(Zt,.8,Mt.z),bow:()=>fe(Ln.position.x,Ln.position.y+20.2*Ln.scale.y,Ln.position.z),princess:()=>fe(Nt.x,1.2,Nt.z),wagon:()=>fe(it.x,1.2,it.z),pony:()=>fe(se.x,1,se.z),door:()=>fe(Zt,1.8,-6),moon:()=>fe(le.x,le.y,le.z),candle:()=>{let n=Mt&&Mt.candles.find(s=>s.lit);return n?(n.m.getWorldPosition(Fe),fe(Fe.x,Fe.y+.9,Fe.z)):null},note:()=>si[0]&&fe(si[0].x,si[0].y,si[0].z),sweet:()=>{let n=Ri.find(s=>s.st==="rest");return n&&fe(n.x,n.y,n.z)}};if(t[i])return t[i]();let e=ds[i];return e&&e.rig.root.visible?fe(e.x,e.y+e.jy+e.h*.5,e.z):null},scene:pe,buds:ds,advance(i,t=1/60,e=!0){for(let n=0;n<i;n+=t)Xm(t);e&&In.render(pe,Ke)},pause(i){_.stop=i},au:Z,G:_};In.compile(pe,Ke);requestAnimationFrame(i=>{Yr=i,document.body.classList.add("on"),qm(i)});})();
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
