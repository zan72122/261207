/*
three.js
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

fflate
MIT License

Copyright (c) 2026 Arjun Barrett

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
(()=>{var Px=Object.defineProperty;var Lx=(r,t)=>{for(var e in t)Px(r,e,{get:t[e],enumerable:!0})};var qi={};Lx(qi,{ACESFilmicToneMapping:()=>rf,AddEquation:()=>Xs,AddOperation:()=>dp,AdditiveAnimationBlendMode:()=>gf,AdditiveBlending:()=>$a,AgXToneMapping:()=>of,AlphaFormat:()=>pf,AlwaysCompare:()=>_f,AlwaysDepth:()=>No,AlwaysStencilFunc:()=>yp,AmbientLight:()=>Nl,AnimationAction:()=>ql,AnimationClip:()=>Gs,AnimationLoader:()=>hu,AnimationMixer:()=>bu,AnimationObjectGroup:()=>Mu,AnimationUtils:()=>cu,ArcCurve:()=>el,ArrayCamera:()=>Hl,ArrowHelper:()=>Wu,AttachedBindMode:()=>Vh,Audio:()=>Vl,AudioAnalyser:()=>Su,AudioContext:()=>Ya,AudioListener:()=>_u,AudioLoader:()=>vu,AxesHelper:()=>qu,BackSide:()=>hi,BasicDepthPacking:()=>xp,BasicShadowMap:()=>ng,BatchedMesh:()=>Zo,BezierInterpolant:()=>Cl,Bone:()=>Ta,BooleanKeyframeTrack:()=>Yn,Box2:()=>Xl,Box3:()=>di,Box3Helper:()=>Gu,BoxGeometry:()=>Bs,BoxHelper:()=>Hu,BufferAttribute:()=>ve,BufferGeometry:()=>Yt,BufferGeometryLoader:()=>kl,ByteType:()=>hf,Cache:()=>Tn,Camera:()=>Ln,CameraHelper:()=>ku,CanvasTexture:()=>au,CapsuleGeometry:()=>Jo,CatmullRomCurve3:()=>il,CineonToneMapping:()=>sf,CircleGeometry:()=>jo,ClampToEdgeWrapping:()=>Fi,Clock:()=>Ru,Color:()=>lt,ColorKeyframeTrack:()=>Ga,ColorManagement:()=>ge,Compatibility:()=>qg,CompressedArrayTexture:()=>su,CompressedCubeTexture:()=>ru,CompressedTexture:()=>_r,CompressedTextureLoader:()=>uu,ConeGeometry:()=>Ia,ConstantAlphaFactor:()=>hp,ConstantColorFactor:()=>lp,Controls:()=>Yu,CubeCamera:()=>Ar,CubeDepthTexture:()=>Ra,CubeReflectionMapping:()=>dn,CubeRefractionMapping:()=>Kn,CubeTexture:()=>zs,CubeTextureLoader:()=>fu,CubicBezierCurve:()=>Pa,CubicBezierCurve3:()=>nl,CubicInterpolant:()=>Al,CullFaceBack:()=>$u,CullFaceFront:()=>Kd,CullFaceFrontBack:()=>ig,CullFaceNone:()=>Zd,Curve:()=>Wi,CurvePath:()=>rl,CustomBlending:()=>Yl,CustomToneMapping:()=>af,CylinderGeometry:()=>Rn,Cylindrical:()=>Iu,Data3DTexture:()=>pr,DataArrayTexture:()=>dr,DataTexture:()=>li,DataTextureLoader:()=>du,DataUtils:()=>Ka,DecrementStencilOp:()=>Mg,DecrementWrapStencilOp:()=>wg,DefaultLoadingManager:()=>Dp,DepthFormat:()=>En,DepthStencilFormat:()=>Nn,DepthTexture:()=>qn,DetachedBindMode:()=>pp,DirectionalLight:()=>Er,DirectionalLightHelper:()=>Bu,DiscreteInterpolant:()=>Rl,DodecahedronGeometry:()=>Qo,DoubleSide:()=>pi,DstAlphaFactor:()=>np,DstColorFactor:()=>rp,DynamicCopyUsage:()=>Bg,DynamicDrawUsage:()=>Dg,DynamicReadUsage:()=>Fg,EdgesGeometry:()=>tl,EllipseCurve:()=>yr,EqualCompare:()=>bp,EqualDepth:()=>Fo,EqualStencilFunc:()=>Rg,EquirectangularReflectionMapping:()=>Ir,EquirectangularRefractionMapping:()=>Pr,Euler:()=>cn,EventDispatcher:()=>Gi,ExternalTexture:()=>Ca,ExtrudeGeometry:()=>cl,FileLoader:()=>fn,Float16BufferAttribute:()=>Qh,Float32BufferAttribute:()=>wt,FloatType:()=>bi,Fog:()=>Vo,FogExp2:()=>Go,FramebufferTexture:()=>nu,FrontSide:()=>Dn,Frustum:()=>Wn,FrustumArray:()=>Ea,GLBufferAttribute:()=>Au,GLSL1:()=>Hg,GLSL3:()=>yf,GreaterCompare:()=>wp,GreaterDepth:()=>zo,GreaterEqualCompare:()=>xf,GreaterEqualDepth:()=>Oo,GreaterEqualStencilFunc:()=>Lg,GreaterStencilFunc:()=>Ig,GridHelper:()=>Ou,Group:()=>Se,HTMLTexture:()=>ou,HalfFloatType:()=>yi,HemisphereLight:()=>Pl,HemisphereLightHelper:()=>Fu,IcosahedronGeometry:()=>hl,ImageBitmapLoader:()=>gu,ImageLoader:()=>Vs,ImageUtils:()=>Ho,IncrementStencilOp:()=>Sg,IncrementWrapStencilOp:()=>bg,InstancedBufferAttribute:()=>Vi,InstancedBufferGeometry:()=>zl,InstancedInterleavedBuffer:()=>Bl,InstancedMesh:()=>us,Int16BufferAttribute:()=>Jh,Int32BufferAttribute:()=>jh,Int8BufferAttribute:()=>Zh,IntType:()=>Jl,InterleavedBuffer:()=>vr,InterleavedBufferAttribute:()=>Os,Interpolant:()=>ds,InterpolateBezier:()=>Wh,InterpolateDiscrete:()=>ga,InterpolateLinear:()=>ko,InterpolateSmooth:()=>Ro,InterpolationSamplingMode:()=>Wg,InterpolationSamplingType:()=>Vg,InvertStencilOp:()=>Tg,KeepStencilOp:()=>Co,KeyframeTrack:()=>Oi,LOD:()=>qo,LatheGeometry:()=>ul,Layers:()=>mr,LessCompare:()=>Mp,LessDepth:()=>Uo,LessEqualCompare:()=>vf,LessEqualDepth:()=>ur,LessEqualStencilFunc:()=>Cg,LessStencilFunc:()=>Ag,Light:()=>Pn,LightProbe:()=>Fl,LightShadow:()=>wr,Line:()=>An,Line3:()=>Lu,LineBasicMaterial:()=>_i,LineCurve:()=>La,LineCurve3:()=>sl,LineDashedMaterial:()=>El,LineLoop:()=>Ko,LineSegments:()=>ji,LinearFilter:()=>Me,LinearInterpolant:()=>Ha,LinearMipMapLinearFilter:()=>lg,LinearMipMapNearestFilter:()=>og,LinearMipmapLinearFilter:()=>tn,LinearMipmapNearestFilter:()=>cf,LinearSRGBColorSpace:()=>Ds,LinearToneMapping:()=>ef,LinearTransfer:()=>xa,Loader:()=>wi,LoaderUtils:()=>Xa,LoadingManager:()=>Wa,LoopOnce:()=>mp,LoopPingPong:()=>vp,LoopRepeat:()=>gp,MOUSE:()=>tg,Material:()=>ci,MaterialBlending:()=>sg,MaterialLoader:()=>Ol,MathUtils:()=>tv,Matrix2:()=>Pu,Matrix3:()=>ne,Matrix4:()=>Jt,MaxEquation:()=>tp,Mesh:()=>fe,MeshBasicMaterial:()=>un,MeshDepthMaterial:()=>Ba,MeshDistanceMaterial:()=>ka,MeshLambertMaterial:()=>wl,MeshMatcapMaterial:()=>Tl,MeshNormalMaterial:()=>bl,MeshPhongMaterial:()=>Sl,MeshPhysicalMaterial:()=>yl,MeshStandardMaterial:()=>Xn,MeshToonMaterial:()=>Ml,MinEquation:()=>Qd,MirroredRepeatWrapping:()=>ma,MixOperation:()=>fp,MultiplyBlending:()=>ju,MultiplyOperation:()=>Ja,NearestFilter:()=>He,NearestMipMapLinearFilter:()=>ag,NearestMipMapNearestFilter:()=>rg,NearestMipmapLinearFilter:()=>$l,NearestMipmapNearestFilter:()=>ja,NeutralToneMapping:()=>lf,NeverCompare:()=>Sp,NeverDepth:()=>Do,NeverStencilFunc:()=>Eg,NoBlending:()=>qs,NoColorSpace:()=>Jn,NoNormalPacking:()=>gg,NoToneMapping:()=>Qi,NormalAnimationBlendMode:()=>Lc,NormalBlending:()=>ps,NormalGAPacking:()=>xg,NormalRGPacking:()=>vg,NotEqualCompare:()=>Tp,NotEqualDepth:()=>Bo,NotEqualStencilFunc:()=>Pg,NumberKeyframeTrack:()=>Mr,Object3D:()=>we,ObjectLoader:()=>mu,ObjectSpaceNormalMap:()=>_p,OctahedronGeometry:()=>Oa,OneFactor:()=>Cr,OneMinusConstantAlphaFactor:()=>up,OneMinusConstantColorFactor:()=>cp,OneMinusDstAlphaFactor:()=>sp,OneMinusDstColorFactor:()=>ap,OneMinusSrcAlphaFactor:()=>tf,OneMinusSrcColorFactor:()=>ip,OrthographicCamera:()=>Tr,PCFShadowMap:()=>Ws,PCFSoftShadowMap:()=>$d,PMREMGenerator:()=>Ur,Path:()=>ks,PerspectiveCamera:()=>Xe,Plane:()=>Si,PlaneGeometry:()=>Cn,PlaneHelper:()=>Vu,PointLight:()=>Dl,PointLightHelper:()=>Uu,Points:()=>xr,PointsMaterial:()=>Aa,PolarGridHelper:()=>zu,PolyhedronGeometry:()=>fs,PositionalAudio:()=>yu,PropertyBinding:()=>Ue,PropertyMixer:()=>Wl,QuadraticBezierCurve:()=>Da,QuadraticBezierCurve3:()=>Na,Quaternion:()=>ai,QuaternionKeyframeTrack:()=>br,QuaternionLinearInterpolant:()=>Il,R11_EAC_Format:()=>cc,RED_GREEN_RGTC2_Format:()=>ro,RED_RGTC1_Format:()=>Cc,REVISION:()=>Yd,RG11_EAC_Format:()=>so,RGBADepthPacking:()=>dg,RGBAFormat:()=>xi,RGBAIntegerFormat:()=>ec,RGBA_ASTC_10x10_Format:()=>bc,RGBA_ASTC_10x5_Format:()=>yc,RGBA_ASTC_10x6_Format:()=>Sc,RGBA_ASTC_10x8_Format:()=>Mc,RGBA_ASTC_12x10_Format:()=>wc,RGBA_ASTC_12x12_Format:()=>Tc,RGBA_ASTC_4x4_Format:()=>fc,RGBA_ASTC_5x4_Format:()=>dc,RGBA_ASTC_5x5_Format:()=>pc,RGBA_ASTC_6x5_Format:()=>mc,RGBA_ASTC_6x6_Format:()=>gc,RGBA_ASTC_8x5_Format:()=>vc,RGBA_ASTC_8x6_Format:()=>xc,RGBA_ASTC_8x8_Format:()=>_c,RGBA_BPTC_Format:()=>Ec,RGBA_ETC2_EAC_Format:()=>lc,RGBA_PVRTC_2BPPV1_Format:()=>rc,RGBA_PVRTC_4BPPV1_Format:()=>sc,RGBA_S3TC_DXT1_Format:()=>eo,RGBA_S3TC_DXT3_Format:()=>io,RGBA_S3TC_DXT5_Format:()=>no,RGBDepthPacking:()=>pg,RGBFormat:()=>mf,RGBIntegerFormat:()=>cg,RGB_BPTC_SIGNED_Format:()=>Ac,RGB_BPTC_UNSIGNED_Format:()=>Rc,RGB_ETC1_Format:()=>ac,RGB_ETC2_Format:()=>oc,RGB_PVRTC_2BPPV1_Format:()=>nc,RGB_PVRTC_4BPPV1_Format:()=>ic,RGB_S3TC_DXT1_Format:()=>to,RGDepthPacking:()=>mg,RGFormat:()=>ms,RGIntegerFormat:()=>tc,RawShaderMaterial:()=>za,Ray:()=>hs,Raycaster:()=>Za,RectAreaLight:()=>Ul,RedFormat:()=>Dr,RedIntegerFormat:()=>Qa,ReinhardToneMapping:()=>nf,RenderObjectRefreshType:()=>Xg,RenderTarget:()=>Sa,RenderTarget3D:()=>wu,RepeatWrapping:()=>ln,ReplaceStencilOp:()=>yg,ReverseSubtractEquation:()=>jd,RingGeometry:()=>fl,SIGNED_R11_EAC_Format:()=>hc,SIGNED_RED_GREEN_RGTC2_Format:()=>Pc,SIGNED_RED_RGTC1_Format:()=>Ic,SIGNED_RG11_EAC_Format:()=>uc,SRGBColorSpace:()=>Ui,SRGBTransfer:()=>Pe,Scene:()=>hn,ShaderChunk:()=>he,ShaderLib:()=>Un,ShaderMaterial:()=>Le,ShadowMaterial:()=>_l,Shape:()=>Hs,ShapeGeometry:()=>dl,ShapePath:()=>Xu,ShapeUtils:()=>on,ShortType:()=>uf,Skeleton:()=>Yo,SkeletonHelper:()=>Nu,SkinnedMesh:()=>Xo,Source:()=>qh,Sphere:()=>oi,SphereGeometry:()=>In,Spherical:()=>Cu,SphericalHarmonics3:()=>qa,SplineCurve:()=>Ua,SpotLight:()=>Ll,SpotLightHelper:()=>Du,Sprite:()=>Wo,SpriteMaterial:()=>wa,SrcAlphaFactor:()=>Qu,SrcAlphaSaturateFactor:()=>op,SrcColorFactor:()=>ep,StaticCopyUsage:()=>zg,StaticDrawUsage:()=>Dc,StaticReadUsage:()=>Ug,StereoCamera:()=>xu,StreamCopyUsage:()=>kg,StreamDrawUsage:()=>Ng,StreamReadUsage:()=>Og,StringKeyframeTrack:()=>Zn,SubtractEquation:()=>Jd,SubtractiveBlending:()=>Ju,TOUCH:()=>eg,TangentSpaceNormalMap:()=>$n,TetrahedronGeometry:()=>pl,Texture:()=>Qe,TextureLoader:()=>pu,TextureSource:()=>Ji,TextureUtils:()=>Zu,Timer:()=>Gl,TimestampQuery:()=>Gg,TorusGeometry:()=>ml,TorusKnotGeometry:()=>gl,Triangle:()=>Fs,TriangleFanDrawMode:()=>fg,TriangleStripDrawMode:()=>ug,TrianglesDrawMode:()=>hg,TubeGeometry:()=>vl,UVMapping:()=>Kl,Uint16BufferAttribute:()=>Ma,Uint32BufferAttribute:()=>ba,Uint8BufferAttribute:()=>Kh,Uint8ClampedBufferAttribute:()=>$h,Uniform:()=>Tu,UniformsGroup:()=>Eu,UniformsLib:()=>Tt,UniformsUtils:()=>Lp,UnsignedByteType:()=>zi,UnsignedInt101111Type:()=>df,UnsignedInt248Type:()=>Ys,UnsignedInt5999Type:()=>ff,UnsignedIntType:()=>en,UnsignedShort4444Type:()=>jl,UnsignedShort5551Type:()=>Ql,UnsignedShortType:()=>Lr,VSMShadowMap:()=>Rr,Vector2:()=>J,Vector3:()=>I,Vector4:()=>ae,VectorKeyframeTrack:()=>Va,VideoFrameTexture:()=>iu,VideoTexture:()=>$o,WebGL3DRenderTarget:()=>Yh,WebGLArrayRenderTarget:()=>Xh,WebGLCoordinateSystem:()=>Hi,WebGLCubeRenderTarget:()=>oo,WebGLRenderTarget:()=>Ze,WebGLRenderer:()=>Oc,WebGLUtils:()=>Gv,WebGPUCoordinateSystem:()=>Ns,WebXRController:()=>gr,WireframeGeometry:()=>xl,WrapAroundEnding:()=>va,ZeroCurvatureEnding:()=>Ps,ZeroFactor:()=>Zl,ZeroSlopeEnding:()=>Ls,ZeroStencilOp:()=>_g,createCanvasElement:()=>Ep,error:()=>Ot,getConsoleFunction:()=>$g,log:()=>ya,setConsoleFunction:()=>Kg,warn:()=>St,warnOnce:()=>Mi});var Yd="188",tg={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},eg={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},Zd=0,$u=1,Kd=2,ig=3,ng=0,Ws=1,$d=2,Rr=3,Dn=0,hi=1,pi=2,qs=0,ps=1,$a=2,Ju=3,ju=4,Yl=5,sg=6,Xs=100,Jd=101,jd=102,Qd=103,tp=104,Zl=200,Cr=201,ep=202,ip=203,Qu=204,tf=205,np=206,sp=207,rp=208,ap=209,op=210,lp=211,cp=212,hp=213,up=214,Do=0,No=1,Uo=2,ur=3,Fo=4,Oo=5,zo=6,Bo=7,Ja=0,fp=1,dp=2,Qi=0,ef=1,nf=2,sf=3,rf=4,af=5,of=6,lf=7,Vh="attached",pp="detached",Kl=300,dn=301,Kn=302,Ir=303,Pr=304,ln=1e3,Fi=1001,ma=1002,He=1003,ja=1004,rg=1004,$l=1005,ag=1005,Me=1006,cf=1007,og=1007,tn=1008,lg=1008,zi=1009,hf=1010,uf=1011,Lr=1012,Jl=1013,en=1014,bi=1015,yi=1016,jl=1017,Ql=1018,Ys=1020,ff=35902,df=35899,pf=1021,mf=1022,xi=1023,En=1026,Nn=1027,Dr=1028,Qa=1029,ms=1030,tc=1031,cg=1032,ec=1033,to=33776,eo=33777,io=33778,no=33779,ic=35840,nc=35841,sc=35842,rc=35843,ac=36196,oc=37492,lc=37496,cc=37488,hc=37489,so=37490,uc=37491,fc=37808,dc=37809,pc=37810,mc=37811,gc=37812,vc=37813,xc=37814,_c=37815,yc=37816,Sc=37817,Mc=37818,bc=37819,wc=37820,Tc=37821,Ec=36492,Ac=36494,Rc=36495,Cc=36283,Ic=36284,ro=36285,Pc=36286,mp=2200,gp=2201,vp=2202,ga=2300,ko=2301,Ro=2302,Wh=2303,Ps=2400,Ls=2401,va=2402,Lc=2500,gf=2501,hg=0,ug=1,fg=2,xp=3200,dg=3201,pg=3202,mg=3203,$n=0,_p=1,Jn="",Ui="srgb",Ds="srgb-linear",xa="linear",Pe="srgb",gg="",vg="rg",xg="ga",_g=0,Co=7680,yg=7681,Sg=7682,Mg=7683,bg=34055,wg=34056,Tg=5386,Eg=512,Ag=513,Rg=514,Cg=515,Ig=516,Pg=517,Lg=518,yp=519,Sp=512,Mp=513,bp=514,vf=515,wp=516,Tp=517,xf=518,_f=519,Dc=35044,Dg=35048,Ng=35040,Ug=35045,Fg=35049,Og=35041,zg=35046,Bg=35050,kg=35042,Hg="100",yf="300 es",Hi=2e3,Ns=2001,Gg={COMPUTE:"compute",RENDER:"render"},Vg={PERSPECTIVE:"perspective",LINEAR:"linear",FLAT:"flat"},Wg={NORMAL:"normal",CENTROID:"centroid",SAMPLE:"sample",FIRST:"first",EITHER:"either"},qg={TEXTURE_COMPARE:"depthTextureCompare"},Xg={NONE:0,SHARED:1,FULL:2};function Dx(r){for(let t=r.length-1;t>=0;--t)if(r[t]>=65535)return!0;return!1}function Um(r,t){let e=r.length;for(r.push(t);e>0;){let i=e-1>>1;if(r[i]<=t)break;r[e]=r[i],e=i}r[e]=t}function Fm(r){let t=r[0],e=r.pop(),i=r.length;if(i===0)return t;let n=0,s;for(;(s=2*n+1)<i&&(s+1<i&&r[s+1]<r[s]&&s++,!(r[s]>=e));)r[n]=r[s],n=s;return r[n]=e,t}var Yg={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(Yg.Float16Array=Float16Array);function fa(r,t){return new Yg[r](t)}function Zg(r){return ArrayBuffer.isView(r)&&!(r instanceof DataView)}function _a(r){return document.createElementNS("http://www.w3.org/1999/xhtml",r)}function Ep(){let r=_a("canvas");return r.style.display="block",r}var Om={},Us=null;function Kg(r){Us=r}function $g(){return Us}function ya(...r){let t="THREE."+r.shift();Us?Us("log",t,...r):console.log(t,...r)}function Jg(r){let t=r[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=r[1];e&&e.isStackTrace?r[0]+=" "+e.getLocation():r[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return r}function St(...r){r=Jg(r);let t="THREE."+r.shift();if(Us)Us("warn",t,...r);else{let e=r[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...r)}}function Ot(...r){r=Jg(r);let t="THREE."+r.shift();if(Us)Us("error",t,...r);else{let e=r[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...r)}}function Mi(...r){let t=r.join(" ");t in Om||(Om[t]=!0,St(...r))}function jg(r,t,e){return new Promise(function(i,n){function s(){switch(r.clientWaitSync(t,r.SYNC_FLUSH_COMMANDS_BIT,0)){case r.WAIT_FAILED:n();break;case r.TIMEOUT_EXPIRED:setTimeout(s,e);break;default:i()}}setTimeout(s,e)})}var Qg={[Do]:Do,[Uo]:zo,[Fo]:Fo,[ur]:Oo,[No]:No,[zo]:Uo,[Bo]:Bo,[Oo]:ur},Gi=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let i=this._listeners;i[t]===void 0&&(i[t]=[]),i[t].indexOf(e)===-1&&i[t].push(e)}hasEventListener(t,e){let i=this._listeners;return i===void 0?!1:i[t]!==void 0&&i[t].indexOf(e)!==-1}removeEventListener(t,e){let i=this._listeners;if(i===void 0)return;let n=i[t];if(n!==void 0){let s=n.indexOf(e);s!==-1&&n.splice(s,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let i=e[t.type];if(i!==void 0){t.target=this;let n=i.slice(0);for(let s=0,a=n.length;s<a;s++)n[s].call(this,t);t.target=null}}},Ai=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],zm=1234567,hr=Math.PI/180,fr=180/Math.PI;function pn(){let r=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,i=Math.random()*4294967295|0;return(Ai[r&255]+Ai[r>>8&255]+Ai[r>>16&255]+Ai[r>>24&255]+"-"+Ai[t&255]+Ai[t>>8&255]+"-"+Ai[t>>16&15|64]+Ai[t>>24&255]+"-"+Ai[e&63|128]+Ai[e>>8&255]+"-"+Ai[e>>16&255]+Ai[e>>24&255]+Ai[i&255]+Ai[i>>8&255]+Ai[i>>16&255]+Ai[i>>24&255]).toLowerCase()}function Qt(r,t,e){return Math.max(t,Math.min(e,r))}function Ap(r,t){return(r%t+t)%t}function Nx(r,t,e,i,n){return i+(r-t)*(n-i)/(e-t)}function Ux(r,t,e){return r!==t?(e-r)/(t-r):0}function Io(r,t,e){return(1-e)*r+e*t}function Fx(r,t,e,i){return Io(r,t,1-Math.exp(-e*i))}function Ox(r,t=1){return t-Math.abs(Ap(r,t*2)-t)}function zx(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*(3-2*r))}function Bx(r,t,e){return r<=t?0:r>=e?1:(r=(r-t)/(e-t),r*r*r*(r*(r*6-15)+10))}function kx(r,t){return r+Math.floor(Math.random()*(t-r+1))}function Hx(r,t){return r+Math.random()*(t-r)}function Gx(r){return r*(.5-Math.random())}function Vx(r){r!==void 0&&(zm=r);let t=zm+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Wx(r){return r*hr}function qx(r){return r*fr}function Xx(r){return r>0&&Number.isInteger(r)&&2**Math.round(Math.log2(r))===r}function Yx(r){return Math.pow(2,Math.ceil(Math.log2(r)))}function Nc(r){return Math.pow(2,Math.floor(Math.log2(r)))}function Zx(r,t,e,i,n){let s=Math.cos,a=Math.sin,o=s(e/2),l=a(e/2),c=s((t+i)/2),h=a((t+i)/2),u=s((t-i)/2),f=a((t-i)/2),d=s((i-t)/2),p=a((i-t)/2);switch(n){case"XYX":r.set(o*h,l*u,l*f,o*c);break;case"YZY":r.set(l*f,o*h,l*u,o*c);break;case"ZXZ":r.set(l*u,l*f,o*h,o*c);break;case"XZX":r.set(o*h,l*p,l*d,o*c);break;case"YXY":r.set(l*d,o*h,l*p,o*c);break;case"ZYZ":r.set(l*p,l*d,o*h,o*c);break;default:St("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+n)}}function Sf(r){switch(r.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Rp(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Sf(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(r/e,-1)}function Cp(r,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return r;let e=Sf(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(r*e)}var tv={DEG2RAD:hr,RAD2DEG:fr,generateUUID:pn,clamp:Qt,euclideanModulo:Ap,mapLinear:Nx,inverseLerp:Ux,lerp:Io,damp:Fx,pingpong:Ox,smoothstep:zx,smootherstep:Bx,randInt:kx,randFloat:Hx,randFloatSpread:Gx,seededRandom:Vx,degToRad:Wx,radToDeg:qx,isPowerOfTwo:Xx,ceilPowerOfTwo:Yx,floorPowerOfTwo:Nc,setQuaternionFromProperEuler:Zx,normalize:Cp,denormalize:Rp},Fp=class Fp{constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,i=this.y,n=t.elements;return this.x=n[0]*e+n[3]*i+n[6],this.y=n[1]*e+n[4]*i+n[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Qt(this.x,t.x,e.x),this.y=Qt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=Qt(this.x,t,e),this.y=Qt(this.y,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Qt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Qt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y;return e*e+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let i=Math.cos(e),n=Math.sin(e),s=this.x-t.x,a=this.y-t.y;return this.x=s*i-a*n+t.x,this.y=s*n+a*i+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}};Fp.prototype.isVector2=!0;var J=Fp,ai=class{constructor(t=0,e=0,i=0,n=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=i,this._w=n}static slerpFlat(t,e,i,n,s,a,o){let l=i[n+0],c=i[n+1],h=i[n+2],u=i[n+3],f=s[a+0],d=s[a+1],p=s[a+2],g=s[a+3];if(u!==g||l!==f||c!==d||h!==p){let m=l*f+c*d+h*p+u*g;m<0&&(f=-f,d=-d,p=-p,g=-g,m=-m);let v=1-o;if(m<.9995){let _=Math.acos(m),S=Math.sin(_);v=Math.sin(v*_)/S,o=Math.sin(o*_)/S,l=l*v+f*o,c=c*v+d*o,h=h*v+p*o,u=u*v+g*o}else{l=l*v+f*o,c=c*v+d*o,h=h*v+p*o,u=u*v+g*o;let _=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=_,c*=_,h*=_,u*=_}}t[e]=l,t[e+1]=c,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,i,n,s,a){let o=i[n],l=i[n+1],c=i[n+2],h=i[n+3],u=s[a],f=s[a+1],d=s[a+2],p=s[a+3];return t[e]=o*p+h*u+l*d-c*f,t[e+1]=l*p+h*f+c*u-o*d,t[e+2]=c*p+h*d+o*f-l*u,t[e+3]=h*p-o*u-l*f-c*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,i,n){return this._x=t,this._y=e,this._z=i,this._w=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let i=t._x,n=t._y,s=t._z,a=t._order,o=Math.cos,l=Math.sin,c=o(i/2),h=o(n/2),u=o(s/2),f=l(i/2),d=l(n/2),p=l(s/2);switch(a){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:St("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let i=e/2,n=Math.sin(i);return this._x=t.x*n,this._y=t.y*n,this._z=t.z*n,this._w=Math.cos(i),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,i=e[0],n=e[4],s=e[8],a=e[1],o=e[5],l=e[9],c=e[2],h=e[6],u=e[10],f=i+o+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(a-n)*d}else if(i>o&&i>u){let d=2*Math.sqrt(1+i-o-u);this._w=(h-l)/d,this._x=.25*d,this._y=(n+a)/d,this._z=(s+c)/d}else if(o>u){let d=2*Math.sqrt(1+o-i-u);this._w=(s-c)/d,this._x=(n+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-i-o);this._w=(a-n)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let i=t.dot(e)+1;return i<1e-8?(i=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=i):(this._x=0,this._y=-t.z,this._z=t.y,this._w=i)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=i),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(Qt(this.dot(t),-1,1)))}rotateTowards(t,e){let i=this.angleTo(t);if(i===0)return this;let n=Math.min(1,e/i);return this.slerp(t,n),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let i=t._x,n=t._y,s=t._z,a=t._w,o=e._x,l=e._y,c=e._z,h=e._w;return this._x=i*h+a*o+n*c-s*l,this._y=n*h+a*l+s*o-i*c,this._z=s*h+a*c+i*l-n*o,this._w=a*h-i*o-n*l-s*c,this._onChangeCallback(),this}slerp(t,e){let i=t._x,n=t._y,s=t._z,a=t._w,o=this.dot(t);o<0&&(i=-i,n=-n,s=-s,a=-a,o=-o);let l=1-e;if(o<.9995){let c=Math.acos(o),h=Math.sin(c);l=Math.sin(l*c)/h,e=Math.sin(e*c)/h,this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this._onChangeCallback()}else this._x=this._x*l+i*e,this._y=this._y*l+n*e,this._z=this._z*l+s*e,this._w=this._w*l+a*e,this.normalize();return this}slerpQuaternions(t,e,i){return this.copy(t).slerp(e,i)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),i=Math.random(),n=Math.sqrt(1-i),s=Math.sqrt(i);return this.set(n*Math.sin(t),n*Math.cos(t),s*Math.sin(e),s*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},Op=class Op{constructor(t=0,e=0,i=0){this.x=t,this.y=e,this.z=i}set(t,e,i){return i===void 0&&(i=this.z),this.x=t,this.y=e,this.z=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Bm.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Bm.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[3]*i+s[6]*n,this.y=s[1]*e+s[4]*i+s[7]*n,this.z=s[2]*e+s[5]*i+s[8]*n,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=t.elements,a=1/(s[3]*e+s[7]*i+s[11]*n+s[15]);return this.x=(s[0]*e+s[4]*i+s[8]*n+s[12])*a,this.y=(s[1]*e+s[5]*i+s[9]*n+s[13])*a,this.z=(s[2]*e+s[6]*i+s[10]*n+s[14])*a,this}applyQuaternion(t){let e=this.x,i=this.y,n=this.z,s=t.x,a=t.y,o=t.z,l=t.w,c=2*(a*n-o*i),h=2*(o*e-s*n),u=2*(s*i-a*e);return this.x=e+l*c+a*u-o*h,this.y=i+l*h+o*c-s*u,this.z=n+l*u+s*h-a*c,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,i=this.y,n=this.z,s=t.elements;return this.x=s[0]*e+s[4]*i+s[8]*n,this.y=s[1]*e+s[5]*i+s[9]*n,this.z=s[2]*e+s[6]*i+s[10]*n,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Qt(this.x,t.x,e.x),this.y=Qt(this.y,t.y,e.y),this.z=Qt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=Qt(this.x,t,e),this.y=Qt(this.y,t,e),this.z=Qt(this.z,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Qt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let i=t.x,n=t.y,s=t.z,a=e.x,o=e.y,l=e.z;return this.x=n*l-s*o,this.y=s*a-i*l,this.z=i*o-n*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let i=t.dot(this)/e;return this.copy(t).multiplyScalar(i)}projectOnPlane(t){return Jf.copy(this).projectOnVector(t),this.sub(Jf)}reflect(t){return this.sub(Jf.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let i=this.dot(t)/e;return Math.acos(Qt(i,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,i=this.y-t.y,n=this.z-t.z;return e*e+i*i+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,i){let n=Math.sin(e)*t;return this.x=n*Math.sin(i),this.y=Math.cos(e)*t,this.z=n*Math.cos(i),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,i){return this.x=t*Math.sin(e),this.y=i,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),i=this.setFromMatrixColumn(t,1).length(),n=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=i,this.z=n,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,i=Math.sqrt(1-e*e);return this.x=i*Math.cos(t),this.y=e,this.z=i*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}};Op.prototype.isVector3=!0;var I=Op,Jf=new I,Bm=new ai,zp=class zp{constructor(t,e,i,n,s,a,o,l,c){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,a,o,l,c)}set(t,e,i,n,s,a,o,l,c){let h=this.elements;return h[0]=t,h[1]=n,h[2]=o,h[3]=e,h[4]=s,h[5]=l,h[6]=i,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],this}extractBasis(t,e,i){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),i.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,a=i[0],o=i[3],l=i[6],c=i[1],h=i[4],u=i[7],f=i[2],d=i[5],p=i[8],g=n[0],m=n[3],v=n[6],_=n[1],S=n[4],y=n[7],b=n[2],M=n[5],x=n[8];return s[0]=a*g+o*_+l*b,s[3]=a*m+o*S+l*M,s[6]=a*v+o*y+l*x,s[1]=c*g+h*_+u*b,s[4]=c*m+h*S+u*M,s[7]=c*v+h*y+u*x,s[2]=f*g+d*_+p*b,s[5]=f*m+d*S+p*M,s[8]=f*v+d*y+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8];return e*a*h-e*o*c-i*s*h+i*o*l+n*s*c-n*a*l}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=h*a-o*c,f=o*l-h*s,d=c*s-a*l,p=e*u+i*f+n*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let g=1/p;return t[0]=u*g,t[1]=(n*c-h*i)*g,t[2]=(o*i-n*a)*g,t[3]=f*g,t[4]=(h*e-n*l)*g,t[5]=(n*s-o*e)*g,t[6]=d*g,t[7]=(i*l-c*e)*g,t[8]=(a*e-i*s)*g,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,i,n,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(i*l,i*c,-i*(l*a+c*o)+a+t,-n*c,n*l,-n*(-c*a+l*o)+o+e,0,0,1),this}scale(t,e){return Mi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(jf.makeScale(t,e)),this}rotate(t){return Mi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(jf.makeRotation(-t)),this}translate(t,e){return Mi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(jf.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,i,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<9;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<9;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t}clone(){return new this.constructor().fromArray(this.elements)}};zp.prototype.isMatrix3=!0;var ne=zp,jf=new ne,km=new ne().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Hm=new ne().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Kx(){let r={enabled:!0,workingColorSpace:Ds,spaces:{},convert:function(n,s,a){return this.enabled===!1||s===a||!s||!a||(this.spaces[s].transfer===Pe&&(n.r=cs(n.r),n.g=cs(n.g),n.b=cs(n.b)),this.spaces[s].primaries!==this.spaces[a].primaries&&(n.applyMatrix3(this.spaces[s].toXYZ),n.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Pe&&(n.r=pa(n.r),n.g=pa(n.g),n.b=pa(n.b))),n},workingToColorSpace:function(n,s){return this.convert(n,this.workingColorSpace,s)},colorSpaceToWorking:function(n,s){return this.convert(n,s,this.workingColorSpace)},getPrimaries:function(n){return this.spaces[n].primaries},getTransfer:function(n){return n===Jn?xa:this.spaces[n].transfer},getToneMappingMode:function(n){return this.spaces[n].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(n,s=this.workingColorSpace){return n.fromArray(this.spaces[s].luminanceCoefficients)},define:function(n){Object.assign(this.spaces,n)},_getMatrix:function(n,s,a){return n.copy(this.spaces[a].fromXYZ).multiply(this.spaces[s].toXYZ)},_getDrawingBufferColorSpace:function(n){return this.spaces[n].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(n=this.workingColorSpace){return this.spaces[n].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],i=[.3127,.329];return r.define({[Ds]:{primaries:t,whitePoint:i,transfer:xa,toXYZ:km,fromXYZ:Hm,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Ui},outputColorSpaceConfig:{drawingBufferColorSpace:Ui}},[Ui]:{primaries:t,whitePoint:i,transfer:Pe,toXYZ:km,fromXYZ:Hm,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Ui}}}),r}var ge=Kx();function cs(r){return r<.04045?r*.0773993808:Math.pow(r*.9478672986+.0521327014,2.4)}function pa(r){return r<.0031308?r*12.92:1.055*Math.pow(r,.41666)-.055}var Xr,Ho=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let i;if(t instanceof HTMLCanvasElement)i=t;else{Xr===void 0&&(Xr=_a("canvas")),Xr.width=t.width,Xr.height=t.height;let n=Xr.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),i=Xr}return i.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=_a("canvas");e.width=t.width,e.height=t.height;let i=e.getContext("2d");i.drawImage(t,0,0,t.width,t.height);let n=i.getImageData(0,0,t.width,t.height),s=n.data;for(let a=0;a<s.length;a++)s[a]=cs(s[a]/255)*255;return i.putImageData(n,0,0),e}else if(t.data){let e=t.data.slice(0);for(let i=0;i<e.length;i++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[i]=Math.floor(cs(e[i]/255)*255):e[i]=cs(e[i]);return{data:e,width:t.width,height:t.height}}else return St("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},$x=0,Ji=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:$x++}),this.uuid=pn(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let i={uuid:this.uuid,url:""},n=this.data;if(n!==null){let s;if(Array.isArray(n)){s=[];for(let a=0,o=n.length;a<o;a++)n[a].isDataTexture?s.push(Qf(n[a].image)):s.push(Qf(n[a]))}else s=Qf(n);i.url=s}return e||(t.images[this.uuid]=i),i}};function Qf(r){return typeof HTMLImageElement<"u"&&r instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&r instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&r instanceof ImageBitmap?Ho.getDataURL(r):r.data?{data:Array.from(r.data),width:r.width,height:r.height,type:r.data.constructor.name}:(St("Texture: Unable to serialize Texture."),{})}var qh=class extends Ji{constructor(t=null){Mi('Source: "Source" has been renamed to "TextureSource". Please update your code to use "THREE.TextureSource" instead.'),super(t),this.isSource=!0}},Jx=0,td=new I,Qe=class r extends Gi{constructor(t=r.DEFAULT_IMAGE,e=r.DEFAULT_MAPPING,i=Fi,n=Fi,s=Me,a=tn,o=xi,l=zi,c=r.DEFAULT_ANISOTROPY,h=Jn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Jx++}),this.uuid=pn(),this.name="",this.source=new Ji(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=i,this.wrapT=n,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new J(0,0),this.repeat=new J(1,1),this.center=new J(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ne,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(td).x}get height(){return this.source.getSize(td).y}get depth(){return this.source.getSize(td).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let i=t[e];if(i===void 0){St(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){St(`Texture.setValues(): property '${e}' does not exist.`);continue}n&&i&&n.isVector2&&i.isVector2||n&&i&&n.isVector3&&i.isVector3||n&&i&&n.isMatrix3&&i.isMatrix3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let i={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(i.userData=this.userData),e||(t.textures[this.uuid]=i),i}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Kl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case ln:t.x=t.x-Math.floor(t.x);break;case Fi:t.x=t.x<0?0:1;break;case ma:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case ln:t.y=t.y-Math.floor(t.y);break;case Fi:t.y=t.y<0?0:1;break;case ma:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Qe.DEFAULT_IMAGE=null;Qe.DEFAULT_MAPPING=Kl;Qe.DEFAULT_ANISOTROPY=1;var Bp=class Bp{constructor(t=0,e=0,i=0,n=1){this.x=t,this.y=e,this.z=i,this.w=n}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,i,n){return this.x=t,this.y=e,this.z=i,this.w=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,i=this.y,n=this.z,s=this.w,a=t.elements;return this.x=a[0]*e+a[4]*i+a[8]*n+a[12]*s,this.y=a[1]*e+a[5]*i+a[9]*n+a[13]*s,this.z=a[2]*e+a[6]*i+a[10]*n+a[14]*s,this.w=a[3]*e+a[7]*i+a[11]*n+a[15]*s,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=Qt(t.w,-1,1);this.w=2*Math.acos(e);let i=Math.sqrt(1-e*e);return i<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/i,this.y=t.y/i,this.z=t.z/i),this}setAxisAngleFromRotationMatrix(t){let e,i,n,s,l=t.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],g=l[2],m=l[6],v=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-g)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+g)<.1&&Math.abs(p+m)<.1&&Math.abs(c+d+v-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let S=(c+1)/2,y=(d+1)/2,b=(v+1)/2,M=(h+f)/4,x=(u+g)/4,w=(p+m)/4;return S>y&&S>b?S<.01?(i=0,n=.707106781,s=.707106781):(i=Math.sqrt(S),n=M/i,s=x/i):y>b?y<.01?(i=.707106781,n=0,s=.707106781):(n=Math.sqrt(y),i=M/n,s=w/n):b<.01?(i=.707106781,n=.707106781,s=0):(s=Math.sqrt(b),i=x/s,n=w/s),this.set(i,n,s,e),this}let _=Math.sqrt((m-p)*(m-p)+(u-g)*(u-g)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(m-p)/_,this.y=(u-g)/_,this.z=(f-h)/_,this.w=Math.acos((c+d+v-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Qt(this.x,t.x,e.x),this.y=Qt(this.y,t.y,e.y),this.z=Qt(this.z,t.z,e.z),this.w=Qt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=Qt(this.x,t,e),this.y=Qt(this.y,t,e),this.z=Qt(this.z,t,e),this.w=Qt(this.w,t,e),this}clampLength(t,e){let i=this.length();return this.divideScalar(i||1).multiplyScalar(Qt(i,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,i){return this.x=t.x+(e.x-t.x)*i,this.y=t.y+(e.y-t.y)*i,this.z=t.z+(e.z-t.z)*i,this.w=t.w+(e.w-t.w)*i,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}};Bp.prototype.isVector4=!0;var ae=Bp,Sa=class extends Gi{constructor(t=1,e=1,i={}){super(),i=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Me,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},i),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=i.depth,this.scissor=new ae(0,0,t,e),this.scissorTest=!1,this.viewport=new ae(0,0,t,e),this.textures=[];let n=i.count;for(let s=0;s<n;s++)this.textures[s]=new Qe({width:t,height:e,depth:i.depth}),this.textures[s].isRenderTargetTexture=!0,this.textures[s].renderTarget=this;this._setTextureOptions(i),this.depthBuffer=i.depthBuffer,this.stencilBuffer=i.stencilBuffer,this.resolveColorBuffer=i.resolveColorBuffer,this.resolveDepthBuffer=i.resolveDepthBuffer,this.resolveStencilBuffer=i.resolveStencilBuffer,this.storeMultisampledColorBuffer=i.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=i.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=i.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=i.depthTexture,this.samples=i.samples,this.multiview=i.multiview,this.useArrayDepthTexture=i.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Me,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let i=0;i<this.textures.length;i++)this.textures[i].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,i=1){if(this.width!==t||this.height!==e||this.depth!==i){this.width=t,this.height=e,this.depth=i;for(let s=0,a=this.textures.length;s<a;s++){let o=this.textures[s],l=o.images?o.images[0]:o.image;l.width=t,l.height=e,l.depth=i,o.isData3DTexture!==!0&&(o.isArrayTexture=l.depth>1)}let n=this._depthTexture;this.textures.length===0&&n!==null&&n.renderTarget===this&&(n.image.width=t,n.image.height=e,n.image.depth=i),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,i=t.textures.length;e<i;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let n=Object.assign({},t.textures[e].image);this.textures[e].source=new Ji(n)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ze=class extends Sa{constructor(t=1,e=1,i={}){super(t,e,i),this.isWebGLRenderTarget=!0}},dr=class extends Qe{constructor(t=null,e=1,i=1,n=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=He,this.minFilter=He,this.wrapR=Fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Xh=class extends Ze{constructor(t=1,e=1,i=1,n={}){super(t,e,n),this.isWebGLArrayRenderTarget=!0,this.depth=i,this.texture=new dr(null,t,e,i),this._setTextureOptions(n),this.texture.isRenderTargetTexture=!0}},pr=class extends Qe{constructor(t=null,e=1,i=1,n=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:i,depth:n},this.magFilter=He,this.minFilter=He,this.wrapR=Fi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},Yh=class extends Ze{constructor(t=1,e=1,i=1,n={}){super(t,e,n),this.isWebGL3DRenderTarget=!0,this.depth=i,this.texture=new pr(null,t,e,i),this._setTextureOptions(n),this.texture.isRenderTargetTexture=!0}},Ku=class Ku{constructor(t,e,i,n,s,a,o,l,c,h,u,f,d,p,g,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,i,n,s,a,o,l,c,h,u,f,d,p,g,m)}set(t,e,i,n,s,a,o,l,c,h,u,f,d,p,g,m){let v=this.elements;return v[0]=t,v[4]=e,v[8]=i,v[12]=n,v[1]=s,v[5]=a,v[9]=o,v[13]=l,v[2]=c,v[6]=h,v[10]=u,v[14]=f,v[3]=d,v[7]=p,v[11]=g,v[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new Ku().fromArray(this.elements)}copy(t){let e=this.elements,i=t.elements;return e[0]=i[0],e[1]=i[1],e[2]=i[2],e[3]=i[3],e[4]=i[4],e[5]=i[5],e[6]=i[6],e[7]=i[7],e[8]=i[8],e[9]=i[9],e[10]=i[10],e[11]=i[11],e[12]=i[12],e[13]=i[13],e[14]=i[14],e[15]=i[15],this}copyPosition(t){let e=this.elements,i=t.elements;return e[12]=i[12],e[13]=i[13],e[14]=i[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,i){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),i.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),i.setFromMatrixColumn(this,2),this)}makeBasis(t,e,i){return this.set(t.x,e.x,i.x,0,t.y,e.y,i.y,0,t.z,e.z,i.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,i=t.elements,n=1/Yr.setFromMatrixColumn(t,0).length(),s=1/Yr.setFromMatrixColumn(t,1).length(),a=1/Yr.setFromMatrixColumn(t,2).length();return e[0]=i[0]*n,e[1]=i[1]*n,e[2]=i[2]*n,e[3]=0,e[4]=i[4]*s,e[5]=i[5]*s,e[6]=i[6]*s,e[7]=0,e[8]=i[8]*a,e[9]=i[9]*a,e[10]=i[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,i=t.x,n=t.y,s=t.z,a=Math.cos(i),o=Math.sin(i),l=Math.cos(n),c=Math.sin(n),h=Math.cos(s),u=Math.sin(s);if(t.order==="XYZ"){let f=a*h,d=a*u,p=o*h,g=o*u;e[0]=l*h,e[4]=-l*u,e[8]=c,e[1]=d+p*c,e[5]=f-g*c,e[9]=-o*l,e[2]=g-f*c,e[6]=p+d*c,e[10]=a*l}else if(t.order==="YXZ"){let f=l*h,d=l*u,p=c*h,g=c*u;e[0]=f+g*o,e[4]=p*o-d,e[8]=a*c,e[1]=a*u,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=g+f*o,e[10]=a*l}else if(t.order==="ZXY"){let f=l*h,d=l*u,p=c*h,g=c*u;e[0]=f-g*o,e[4]=-a*u,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=g-f*o,e[2]=-a*c,e[6]=o,e[10]=a*l}else if(t.order==="ZYX"){let f=a*h,d=a*u,p=o*h,g=o*u;e[0]=l*h,e[4]=p*c-d,e[8]=f*c+g,e[1]=l*u,e[5]=g*c+f,e[9]=d*c-p,e[2]=-c,e[6]=o*l,e[10]=a*l}else if(t.order==="YZX"){let f=a*l,d=a*c,p=o*l,g=o*c;e[0]=l*h,e[4]=g-f*u,e[8]=p*u+d,e[1]=u,e[5]=a*h,e[9]=-o*h,e[2]=-c*h,e[6]=d*u+p,e[10]=f-g*u}else if(t.order==="XZY"){let f=a*l,d=a*c,p=o*l,g=o*c;e[0]=l*h,e[4]=-u,e[8]=c*h,e[1]=f*u+g,e[5]=a*h,e[9]=d*u-p,e[2]=p*u-d,e[6]=o*h,e[10]=g*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(jx,t,Qx)}lookAt(t,e,i){let n=this.elements;return Ki.subVectors(t,e),Ki.lengthSq()===0&&(Ki.z=1),Ki.normalize(),Es.crossVectors(i,Ki),Es.lengthSq()===0&&(Math.abs(i.z)===1?Ki.x+=1e-4:Ki.z+=1e-4,Ki.normalize(),Es.crossVectors(i,Ki)),Es.normalize(),Kc.crossVectors(Ki,Es),n[0]=Es.x,n[4]=Kc.x,n[8]=Ki.x,n[1]=Es.y,n[5]=Kc.y,n[9]=Ki.y,n[2]=Es.z,n[6]=Kc.z,n[10]=Ki.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let i=t.elements,n=e.elements,s=this.elements,a=i[0],o=i[4],l=i[8],c=i[12],h=i[1],u=i[5],f=i[9],d=i[13],p=i[2],g=i[6],m=i[10],v=i[14],_=i[3],S=i[7],y=i[11],b=i[15],M=n[0],x=n[4],w=n[8],P=n[12],A=n[1],C=n[5],N=n[9],U=n[13],O=n[2],G=n[6],q=n[10],k=n[14],Q=n[3],V=n[7],tt=n[11],ut=n[15];return s[0]=a*M+o*A+l*O+c*Q,s[4]=a*x+o*C+l*G+c*V,s[8]=a*w+o*N+l*q+c*tt,s[12]=a*P+o*U+l*k+c*ut,s[1]=h*M+u*A+f*O+d*Q,s[5]=h*x+u*C+f*G+d*V,s[9]=h*w+u*N+f*q+d*tt,s[13]=h*P+u*U+f*k+d*ut,s[2]=p*M+g*A+m*O+v*Q,s[6]=p*x+g*C+m*G+v*V,s[10]=p*w+g*N+m*q+v*tt,s[14]=p*P+g*U+m*k+v*ut,s[3]=_*M+S*A+y*O+b*Q,s[7]=_*x+S*C+y*G+b*V,s[11]=_*w+S*N+y*q+b*tt,s[15]=_*P+S*U+y*k+b*ut,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],i=t[4],n=t[8],s=t[12],a=t[1],o=t[5],l=t[9],c=t[13],h=t[2],u=t[6],f=t[10],d=t[14],p=t[3],g=t[7],m=t[11],v=t[15],_=l*d-c*f,S=o*d-c*u,y=o*f-l*u,b=a*d-c*h,M=a*f-l*h,x=a*u-o*h;return e*(g*_-m*S+v*y)-i*(p*_-m*b+v*M)+n*(p*S-g*b+v*x)-s*(p*y-g*M+m*x)}determinantAffine(){let t=this.elements,e=t[0],i=t[4],n=t[8],s=t[1],a=t[5],o=t[9],l=t[2],c=t[6],h=t[10];return e*(a*h-o*c)-i*(s*h-o*l)+n*(s*c-a*l)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,i){let n=this.elements;return t.isVector3?(n[12]=t.x,n[13]=t.y,n[14]=t.z):(n[12]=t,n[13]=e,n[14]=i),this}invert(){let t=this.elements,e=t[0],i=t[1],n=t[2],s=t[3],a=t[4],o=t[5],l=t[6],c=t[7],h=t[8],u=t[9],f=t[10],d=t[11],p=t[12],g=t[13],m=t[14],v=t[15],_=e*o-i*a,S=e*l-n*a,y=e*c-s*a,b=i*l-n*o,M=i*c-s*o,x=n*c-s*l,w=h*g-u*p,P=h*m-f*p,A=h*v-d*p,C=u*m-f*g,N=u*v-d*g,U=f*v-d*m,O=_*U-S*N+y*C+b*A-M*P+x*w;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let G=1/O;return t[0]=(o*U-l*N+c*C)*G,t[1]=(n*N-i*U-s*C)*G,t[2]=(g*x-m*M+v*b)*G,t[3]=(f*M-u*x-d*b)*G,t[4]=(l*A-a*U-c*P)*G,t[5]=(e*U-n*A+s*P)*G,t[6]=(m*y-p*x-v*S)*G,t[7]=(h*x-f*y+d*S)*G,t[8]=(a*N-o*A+c*w)*G,t[9]=(i*A-e*N-s*w)*G,t[10]=(p*M-g*y+v*_)*G,t[11]=(u*y-h*M-d*_)*G,t[12]=(o*P-a*C-l*w)*G,t[13]=(e*C-i*P+n*w)*G,t[14]=(g*S-p*b-m*_)*G,t[15]=(h*b-u*S+f*_)*G,this}scale(t){let e=this.elements,i=t.x,n=t.y,s=t.z;return e[0]*=i,e[4]*=n,e[8]*=s,e[1]*=i,e[5]*=n,e[9]*=s,e[2]*=i,e[6]*=n,e[10]*=s,e[3]*=i,e[7]*=n,e[11]*=s,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],i=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],n=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,i,n))}makeTranslation(t,e,i){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,i,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),i=Math.sin(t);return this.set(1,0,0,0,0,e,-i,0,0,i,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,0,i,0,0,1,0,0,-i,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),i=Math.sin(t);return this.set(e,-i,0,0,i,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let i=Math.cos(e),n=Math.sin(e),s=1-i,a=t.x,o=t.y,l=t.z,c=s*a,h=s*o;return this.set(c*a+i,c*o-n*l,c*l+n*o,0,c*o+n*l,h*o+i,h*l-n*a,0,c*l-n*o,h*l+n*a,s*l*l+i,0,0,0,0,1),this}makeScale(t,e,i){return this.set(t,0,0,0,0,e,0,0,0,0,i,0,0,0,0,1),this}makeShear(t,e,i,n,s,a){return this.set(1,i,s,0,t,1,a,0,e,n,1,0,0,0,0,1),this}compose(t,e,i){let n=this.elements,s=e._x,a=e._y,o=e._z,l=e._w,c=s+s,h=a+a,u=o+o,f=s*c,d=s*h,p=s*u,g=a*h,m=a*u,v=o*u,_=l*c,S=l*h,y=l*u,b=i.x,M=i.y,x=i.z;return n[0]=(1-(g+v))*b,n[1]=(d+y)*b,n[2]=(p-S)*b,n[3]=0,n[4]=(d-y)*M,n[5]=(1-(f+v))*M,n[6]=(m+_)*M,n[7]=0,n[8]=(p+S)*x,n[9]=(m-_)*x,n[10]=(1-(f+g))*x,n[11]=0,n[12]=t.x,n[13]=t.y,n[14]=t.z,n[15]=1,this}decompose(t,e,i){let n=this.elements;t.x=n[12],t.y=n[13],t.z=n[14];let s=this.determinantAffine();if(s===0)return i.set(1,1,1),e.identity(),this;let a=Yr.set(n[0],n[1],n[2]).length(),o=Yr.set(n[4],n[5],n[6]).length(),l=Yr.set(n[8],n[9],n[10]).length();s<0&&(a=-a),yn.copy(this);let c=1/a,h=1/o,u=1/l;return yn.elements[0]*=c,yn.elements[1]*=c,yn.elements[2]*=c,yn.elements[4]*=h,yn.elements[5]*=h,yn.elements[6]*=h,yn.elements[8]*=u,yn.elements[9]*=u,yn.elements[10]*=u,e.setFromRotationMatrix(yn),i.x=a,i.y=o,i.z=l,this}makePerspective(t,e,i,n,s,a,o=Hi,l=!1){let c=this.elements,h=2*s/(e-t),u=2*s/(i-n),f=(e+t)/(e-t),d=(i+n)/(i-n),p,g;if(l)p=s/(a-s),g=a*s/(a-s);else if(o===Hi)p=-(a+s)/(a-s),g=-2*a*s/(a-s);else if(o===Ns)p=-a/(a-s),g=-a*s/(a-s);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,i,n,s,a,o=Hi,l=!1){let c=this.elements,h=2/(e-t),u=2/(i-n),f=-(e+t)/(e-t),d=-(i+n)/(i-n),p,g;if(l)p=1/(a-s),g=a/(a-s);else if(o===Hi)p=-2/(a-s),g=-(a+s)/(a-s);else if(o===Ns)p=-1/(a-s),g=-s/(a-s);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,i=t.elements;for(let n=0;n<16;n++)if(e[n]!==i[n])return!1;return!0}fromArray(t,e=0){for(let i=0;i<16;i++)this.elements[i]=t[i+e];return this}toArray(t=[],e=0){let i=this.elements;return t[e]=i[0],t[e+1]=i[1],t[e+2]=i[2],t[e+3]=i[3],t[e+4]=i[4],t[e+5]=i[5],t[e+6]=i[6],t[e+7]=i[7],t[e+8]=i[8],t[e+9]=i[9],t[e+10]=i[10],t[e+11]=i[11],t[e+12]=i[12],t[e+13]=i[13],t[e+14]=i[14],t[e+15]=i[15],t}};Ku.prototype.isMatrix4=!0;var Jt=Ku,Yr=new I,yn=new Jt,jx=new I(0,0,0),Qx=new I(1,1,1),Es=new I,Kc=new I,Ki=new I,Gm=new Jt,Vm=new ai,cn=class r{constructor(t=0,e=0,i=0,n=r.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=i,this._order=n}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,i,n=this._order){return this._x=t,this._y=e,this._z=i,this._order=n,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,i=!0){let n=t.elements,s=n[0],a=n[4],o=n[8],l=n[1],c=n[5],h=n[9],u=n[2],f=n[6],d=n[10];switch(e){case"XYZ":this._y=Math.asin(Qt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Qt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,s),this._z=0);break;case"ZXY":this._x=Math.asin(Qt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Qt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Qt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Qt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:St("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,i===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,i){return Gm.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Gm,e,i)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Vm.setFromEuler(this),this.setFromQuaternion(Vm,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};cn.DEFAULT_ORDER="XYZ";var mr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},t_=0,Wm=new I,Zr=new ai,is=new Jt,$c=new I,mo=new I,e_=new I,i_=new ai,qm=new I(1,0,0),Xm=new I(0,1,0),Ym=new I(0,0,1),Zm={type:"added"},n_={type:"removed"},Kr={type:"childadded",child:null},ed={type:"childremoved",child:null},id=!0,nd=!0,we=class r extends Gi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:t_++}),this.uuid=pn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=r.DEFAULT_UP.clone();let t=new I,e=new cn,i=new ai,n=new I(1,1,1);function s(){i.setFromEuler(e,!1)}function a(){e.setFromQuaternion(i,void 0,!1)}e._onChange(s),i._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:i},scale:{configurable:!0,enumerable:!0,value:n},modelViewMatrix:{value:new Jt},normalMatrix:{value:new ne}}),this.matrix=new Jt,this.matrixWorld=new Jt,this.matrixAutoUpdate=id,this.matrixWorldAutoUpdate=nd,this.matrixWorldNeedsUpdate=!1,this.layers=new mr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Zr.setFromAxisAngle(t,e),this.quaternion.multiply(Zr),this}rotateOnWorldAxis(t,e){return Zr.setFromAxisAngle(t,e),this.quaternion.premultiply(Zr),this}rotateX(t){return this.rotateOnAxis(qm,t)}rotateY(t){return this.rotateOnAxis(Xm,t)}rotateZ(t){return this.rotateOnAxis(Ym,t)}translateOnAxis(t,e){return Wm.copy(t).applyQuaternion(this.quaternion),this.position.add(Wm.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(qm,t)}translateY(t){return this.translateOnAxis(Xm,t)}translateZ(t){return this.translateOnAxis(Ym,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(is.copy(this.matrixWorld).invert())}lookAt(t,e,i){t.isVector3?$c.copy(t):$c.set(t,e,i);let n=this.parent;this.updateWorldMatrix(!0,!1),mo.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?is.lookAt(mo,$c,this.up):is.lookAt($c,mo,this.up),this.quaternion.setFromRotationMatrix(is),n&&(is.extractRotation(n.matrixWorld),Zr.setFromRotationMatrix(is),this.quaternion.premultiply(Zr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ot("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Zm),Kr.child=t,this.dispatchEvent(Kr),Kr.child=null):Ot("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let i=0;i<arguments.length;i++)this.remove(arguments[i]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(n_),ed.child=t,this.dispatchEvent(ed),ed.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),is.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),is.multiply(t.parent.matrixWorld)),t.applyMatrix4(is),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Zm),Kr.child=t,this.dispatchEvent(Kr),Kr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let i=0,n=this.children.length;i<n;i++){let a=this.children[i].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,i=[]){this[t]===e&&i.push(this);let n=this.children;for(let s=0,a=n.length;s<a;s++)n[s].getObjectsByProperty(t,e,i);return i}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mo,t,e_),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(mo,i_,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,i=t.y,n=t.z,s=this.matrix.elements;s[12]+=e-s[0]*e-s[4]*i-s[8]*n,s[13]+=i-s[1]*e-s[5]*i-s[9]*n,s[14]+=n-s[2]*e-s[6]*i-s[10]*n}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let i=0,n=e.length;i<n;i++)e[i].updateMatrixWorld(t)}updateWorldMatrix(t,e,i=!1){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1)===!0&&(i=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||i)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,i=!0),e===!0){let s=this.children;for(let a=0,o=s.length;a<o;a++)s[a].updateWorldMatrix(!1,!0,i)}return i}toJSON(t){let e=t===void 0||typeof t=="string",i={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},i.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let n={};n.uuid=this.uuid,n.type=this.type,n.name=this.name,n.castShadow=this.castShadow,n.receiveShadow=this.receiveShadow,n.visible=this.visible,n.frustumCulled=this.frustumCulled,n.renderOrder=this.renderOrder,n.static=this.static,n.matrixAutoUpdate=this.matrixAutoUpdate,n.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(n.userData=this.userData),n.layers=this.layers.mask,n.matrix=this.matrix.toArray(),n.up=this.up.toArray(),this.pivot!==null&&(n.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(n.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(n.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(n.count=this.count),this.isInstancedMesh&&(n.type="InstancedMesh",n.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(n.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(n.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(n.type="BatchedMesh",n.perObjectFrustumCulled=this.perObjectFrustumCulled,n.sortObjects=this.sortObjects,n.drawRanges=this._drawRanges,n.reservedRanges=this._reservedRanges,n.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),n.instanceInfo=this._instanceInfo.map(o=>({...o})),n.availableInstanceIds=this._availableInstanceIds.slice(),n.availableGeometryIds=this._availableGeometryIds.slice(),n.nextIndexStart=this._nextIndexStart,n.nextVertexStart=this._nextVertexStart,n.geometryCount=this._geometryCount,n.maxInstanceCount=this._maxInstanceCount,n.maxVertexCount=this._maxVertexCount,n.maxIndexCount=this._maxIndexCount,n.geometryInitialized=this._geometryInitialized,n.matricesTexture=this._matricesTexture.toJSON(t),n.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(n.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(n.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(n.boundingBox=this.boundingBox.toJSON()));function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(t)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?n.background=this.background.toJSON():this.background.isTexture&&(n.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(n.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){n.geometry=s(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];s(t.shapes,u)}else s(t.shapes,l)}}if(this.isSkinnedMesh&&(n.bindMode=this.bindMode,n.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(t.skeletons,this.skeleton),n.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(t.materials,this.material[l]));n.material=o}else n.material=s(t.materials,this.material);if(this.children.length>0){n.children=[];for(let o=0;o<this.children.length;o++)n.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){n.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];n.animations.push(s(t.animations,l))}}if(e){let o=a(t.geometries),l=a(t.materials),c=a(t.textures),h=a(t.images),u=a(t.shapes),f=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(i.geometries=o),l.length>0&&(i.materials=l),c.length>0&&(i.textures=c),h.length>0&&(i.images=h),u.length>0&&(i.shapes=u),f.length>0&&(i.skeletons=f),d.length>0&&(i.animations=d),p.length>0&&(i.nodes=p)}return i.object=n,i;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let i=0;i<t.children.length;i++){let n=t.children[i];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return Mi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),id}static set DEFAULT_MATRIX_AUTO_UPDATE(t){Mi('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),id=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return Mi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),nd}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){Mi('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),nd=t}};we.DEFAULT_UP=new I(0,1,0);var Se=class extends we{constructor(){super(),this.isGroup=!0,this.type="Group"}},s_={type:"move"},gr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Se,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Se,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Se,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let i of t.hand.values())this._getHandJoint(e,i)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,i){let n=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(c&&t.hand){a=!0;for(let g of t.hand.values()){let m=e.getJointPose(g,i),v=this._getHandJoint(c,g);m!==null&&(v.matrix.fromArray(m.transform.matrix),v.matrix.decompose(v.position,v.quaternion,v.scale),v.matrixWorldNeedsUpdate=!0,v.jointRadius=m.radius),v.visible=m!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else l!==null&&t.gripSpace&&(s=e.getPose(t.gripSpace,i),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(n=e.getPose(t.targetRaySpace,i),n===null&&s!==null&&(n=s),n!==null&&(o.matrix.fromArray(n.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,n.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(n.linearVelocity)):o.hasLinearVelocity=!1,n.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(n.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(s_)))}return o!==null&&(o.visible=n!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let i=new Se;i.matrixAutoUpdate=!1,i.visible=!1,t.joints[e.jointName]=i,t.add(i)}return t.joints[e.jointName]}},ev={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Sn={h:0,s:0,l:0},Qs={h:0,s:0,l:0};function sd(r,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?r+(t-r)*6*e:e<1/2?t:e<2/3?r+(t-r)*6*(2/3-e):r}var lt=class{constructor(t,e,i){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,i)}set(t,e,i){if(e===void 0&&i===void 0){let n=t;n&&n.isColor?this.copy(n):typeof n=="number"?this.setHex(n):typeof n=="string"&&this.setStyle(n)}else this.setRGB(t,e,i);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ui){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ge.colorSpaceToWorking(this,e),this}setRGB(t,e,i,n=ge.workingColorSpace){return this.r=t,this.g=e,this.b=i,ge.colorSpaceToWorking(this,n),this}setHSL(t,e,i,n=ge.workingColorSpace){if(t=Ap(t,1),e=Qt(e,0,1),i=Qt(i,0,1),e===0)this.r=this.g=this.b=i;else{let s=i<=.5?i*(1+e):i+e-i*e,a=2*i-s;this.r=sd(a,s,t+1/3),this.g=sd(a,s,t),this.b=sd(a,s,t-1/3)}return ge.colorSpaceToWorking(this,n),this}setStyle(t,e=Ui){function i(s){s!==void 0&&parseFloat(s)<1&&St("Color: Alpha component of "+t+" will be ignored.")}let n;if(n=/^(\w+)\(([^\)]*)\)/.exec(t)){let s,a=n[1],o=n[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,e);if(s=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setRGB(Math.min(100,parseFloat(s[1]))/100,Math.min(100,parseFloat(s[2]))/100,Math.min(100,parseFloat(s[3]))/100,e);break;case"hsl":case"hsla":if(s=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return i(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,e);break;default:St("Color: Unknown color model "+t)}}else if(n=/^\#([A-Fa-f\d]+)$/.exec(t)){let s=n[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(s,16),e);St("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ui){let i=ev[t.toLowerCase()];return i!==void 0?this.setHex(i,e):St("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=cs(t.r),this.g=cs(t.g),this.b=cs(t.b),this}copyLinearToSRGB(t){return this.r=pa(t.r),this.g=pa(t.g),this.b=pa(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ui){return ge.workingToColorSpace(Ri.copy(this),t),Math.round(Qt(Ri.r*255,0,255))*65536+Math.round(Qt(Ri.g*255,0,255))*256+Math.round(Qt(Ri.b*255,0,255))}getHexString(t=Ui){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ge.workingColorSpace){ge.workingToColorSpace(Ri.copy(this),e);let i=Ri.r,n=Ri.g,s=Ri.b,a=Math.max(i,n,s),o=Math.min(i,n,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let u=a-o;switch(c=h<=.5?u/(a+o):u/(2-a-o),a){case i:l=(n-s)/u+(n<s?6:0);break;case n:l=(s-i)/u+2;break;case s:l=(i-n)/u+4;break}l/=6}return t.h=l,t.s=c,t.l=h,t}getRGB(t,e=ge.workingColorSpace){return ge.workingToColorSpace(Ri.copy(this),e),t.r=Ri.r,t.g=Ri.g,t.b=Ri.b,t}getStyle(t=Ui){ge.workingToColorSpace(Ri.copy(this),t);let e=Ri.r,i=Ri.g,n=Ri.b;return t!==Ui?`color(${t} ${e.toFixed(3)} ${i.toFixed(3)} ${n.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(i*255)},${Math.round(n*255)})`}offsetHSL(t,e,i){return this.getHSL(Sn),this.setHSL(Sn.h+t,Sn.s+e,Sn.l+i)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,i){return this.r=t.r+(e.r-t.r)*i,this.g=t.g+(e.g-t.g)*i,this.b=t.b+(e.b-t.b)*i,this}lerpHSL(t,e){this.getHSL(Sn),t.getHSL(Qs),Sn.s===0&&(Sn.h=Qs.h),Qs.s===0&&(Qs.h=Sn.h);let i=Io(Sn.h,Qs.h,e),n=Io(Sn.s,Qs.s,e),s=Io(Sn.l,Qs.l,e);return this.setHSL(i,n,s),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,i=this.g,n=this.b,s=t.elements;return this.r=s[0]*e+s[3]*i+s[6]*n,this.g=s[1]*e+s[4]*i+s[7]*n,this.b=s[2]*e+s[5]*i+s[8]*n,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ri=new lt;lt.NAMES=ev;var Go=class r{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new lt(t),this.density=e}clone(){return new r(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},Vo=class r{constructor(t,e=1,i=1e3){this.isFog=!0,this.name="",this.color=new lt(t),this.near=e,this.far=i}clone(){return new r(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},hn=class extends we{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new cn,this.environmentIntensity=1,this.environmentRotation=new cn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},Mn=new I,ns=new I,rd=new I,ss=new I,$r=new I,Jr=new I,Km=new I,ad=new I,od=new I,ld=new I,cd=new ae,hd=new ae,ud=new ae,Fs=class r{constructor(t=new I,e=new I,i=new I){this.a=t,this.b=e,this.c=i}static getNormal(t,e,i,n){n.subVectors(i,e),Mn.subVectors(t,e),n.cross(Mn);let s=n.lengthSq();return s>0?n.multiplyScalar(1/Math.sqrt(s)):n.set(0,0,0)}static getBarycoord(t,e,i,n,s){Mn.subVectors(n,e),ns.subVectors(i,e),rd.subVectors(t,e);let a=Mn.dot(Mn),o=Mn.dot(ns),l=Mn.dot(rd),c=ns.dot(ns),h=ns.dot(rd),u=a*c-o*o;if(u===0)return s.set(0,0,0),null;let f=1/u,d=(c*l-o*h)*f,p=(a*h-o*l)*f;return s.set(1-d-p,p,d)}static containsPoint(t,e,i,n){return this.getBarycoord(t,e,i,n,ss)===null?!1:ss.x>=0&&ss.y>=0&&ss.x+ss.y<=1}static getInterpolation(t,e,i,n,s,a,o,l){return this.getBarycoord(t,e,i,n,ss)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,ss.x),l.addScaledVector(a,ss.y),l.addScaledVector(o,ss.z),l)}static getInterpolatedAttribute(t,e,i,n,s,a){return cd.setScalar(0),hd.setScalar(0),ud.setScalar(0),cd.fromBufferAttribute(t,e),hd.fromBufferAttribute(t,i),ud.fromBufferAttribute(t,n),a.setScalar(0),a.addScaledVector(cd,s.x),a.addScaledVector(hd,s.y),a.addScaledVector(ud,s.z),a}static isFrontFacing(t,e,i,n){return Mn.subVectors(i,e),ns.subVectors(t,e),Mn.cross(ns).dot(n)<0}set(t,e,i){return this.a.copy(t),this.b.copy(e),this.c.copy(i),this}setFromPointsAndIndices(t,e,i,n){return this.a.copy(t[e]),this.b.copy(t[i]),this.c.copy(t[n]),this}setFromAttributeAndIndices(t,e,i,n){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,i),this.c.fromBufferAttribute(t,n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Mn.subVectors(this.c,this.b),ns.subVectors(this.a,this.b),Mn.cross(ns).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return r.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return r.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,i,n,s){return r.getInterpolation(t,this.a,this.b,this.c,e,i,n,s)}containsPoint(t){return r.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return r.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let i=this.a,n=this.b,s=this.c,a,o;$r.subVectors(n,i),Jr.subVectors(s,i),ad.subVectors(t,i);let l=$r.dot(ad),c=Jr.dot(ad);if(l<=0&&c<=0)return e.copy(i);od.subVectors(t,n);let h=$r.dot(od),u=Jr.dot(od);if(h>=0&&u<=h)return e.copy(n);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return a=l/(l-h),e.copy(i).addScaledVector($r,a);ld.subVectors(t,s);let d=$r.dot(ld),p=Jr.dot(ld);if(p>=0&&d<=p)return e.copy(s);let g=d*c-l*p;if(g<=0&&c>=0&&p<=0)return o=c/(c-p),e.copy(i).addScaledVector(Jr,o);let m=h*p-d*u;if(m<=0&&u-h>=0&&d-p>=0)return Km.subVectors(s,n),o=(u-h)/(u-h+(d-p)),e.copy(n).addScaledVector(Km,o);let v=1/(m+g+f);return a=g*v,o=f*v,e.copy(i).addScaledVector($r,a).addScaledVector(Jr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},di=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e+=3)this.expandByPoint(bn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,i=t.count;e<i;e++)this.expandByPoint(bn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=bn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let i=t.geometry;if(i!==void 0){let s=i.getAttribute("position");if(e===!0&&s!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=s.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,bn):bn.fromBufferAttribute(s,a),bn.applyMatrix4(t.matrixWorld),this.expandByPoint(bn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Jc.copy(t.boundingBox)):(i.boundingBox===null&&i.computeBoundingBox(),Jc.copy(i.boundingBox)),Jc.applyMatrix4(t.matrixWorld),this.union(Jc)}let n=t.children;for(let s=0,a=n.length;s<a;s++)this.expandByObject(n[s],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,bn),bn.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,i;return t.normal.x>0?(e=t.normal.x*this.min.x,i=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,i=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,i+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,i+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,i+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,i+=t.normal.z*this.min.z),e<=-t.constant&&i>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(go),jc.subVectors(this.max,go),jr.subVectors(t.a,go),Qr.subVectors(t.b,go),ta.subVectors(t.c,go),!fd(r_,jr,Qr,ta,jc)))return!1;As.subVectors(Qr,jr),Rs.subVectors(ta,Qr),tr.subVectors(jr,ta);let e=[0,-As.z,As.y,0,-Rs.z,Rs.y,0,-tr.z,tr.y,As.z,0,-As.x,Rs.z,0,-Rs.x,tr.z,0,-tr.x,-As.y,As.x,0,-Rs.y,Rs.x,0,-tr.y,tr.x,0];return fd(e,jr,Qr,ta,jc)?(Qc.crossVectors(As,Rs),e=[Qc.x,Qc.y,Qc.z],fd(e,jr,Qr,ta,jc)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,bn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(bn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(rs[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),rs[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),rs[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),rs[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),rs[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),rs[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),rs[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),rs[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(rs),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},rs=[new I,new I,new I,new I,new I,new I,new I,new I],bn=new I,Jc=new di,jr=new I,Qr=new I,ta=new I,As=new I,Rs=new I,tr=new I,go=new I,jc=new I,Qc=new I,er=new I,r_=[1,0,0,0,1,0,0,0,1];function fd(r,t,e,i,n){for(let s=0,a=r.length-3;s<=a;s+=3){er.fromArray(r,s);let o=n.x*Math.abs(er.x)+n.y*Math.abs(er.y)+n.z*Math.abs(er.z),l=t.dot(er),c=e.dot(er),h=i.dot(er);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var ri=new I,th=new J,a_=0,ve=class extends Gi{constructor(t,e,i=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:a_++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=i,this.usage=Dc,this.updateRanges=[],this.gpuType=bi,this.version=0,this._normalizationScale=t!==void 0?Sf(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,i){t*=this.itemSize,i*=e.itemSize;for(let n=0,s=this.itemSize;n<s;n++)this.array[t+n]=e.array[i+n];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,i=this.count;e<i;e++)th.fromBufferAttribute(this,e),th.applyMatrix3(t),this.setXY(e,th.x,th.y);else if(this.itemSize===3)for(let e=0,i=this.count;e<i;e++)ri.fromBufferAttribute(this,e),ri.applyMatrix3(t),this.setXYZ(e,ri.x,ri.y,ri.z);return this}applyMatrix4(t){for(let e=0,i=this.count;e<i;e++)ri.fromBufferAttribute(this,e),ri.applyMatrix4(t),this.setXYZ(e,ri.x,ri.y,ri.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)ri.fromBufferAttribute(this,e),ri.applyNormalMatrix(t),this.setXYZ(e,ri.x,ri.y,ri.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)ri.fromBufferAttribute(this,e),ri.transformDirection(t),this.setXYZ(e,ri.x,ri.y,ri.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let i=this.array[t*this.itemSize+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.array[t*this.itemSize+e]=i,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=i,this}setXYZ(t,e,i,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this}setXYZW(t,e,i,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=i,this.array[t+2]=n,this.array[t+3]=s,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Rp(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Cp(t,this.array)}},Zh=class extends ve{constructor(t,e,i){super(new Int8Array(t),e,i)}},Kh=class extends ve{constructor(t,e,i){super(new Uint8Array(t),e,i)}},$h=class extends ve{constructor(t,e,i){super(new Uint8ClampedArray(t),e,i)}},Jh=class extends ve{constructor(t,e,i){super(new Int16Array(t),e,i)}},Ma=class extends ve{constructor(t,e,i){super(new Uint16Array(t),e,i)}},jh=class extends ve{constructor(t,e,i){super(new Int32Array(t),e,i)}},ba=class extends ve{constructor(t,e,i){super(new Uint32Array(t),e,i)}},Qh=class extends ve{constructor(t,e,i){typeof Float16Array<"u"?super(new Float16Array(t),e,i):(Mi("Float16BufferAttribute: Float16Array is not supported. Falling back to Float32Array."),super(new Float32Array(t),e,i)),this.isFloat16BufferAttribute=!0}},wt=class extends ve{constructor(t,e,i){super(new Float32Array(t),e,i)}},o_=new di,vo=new I,dd=new I,oi=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let i=this.center;e!==void 0?i.copy(e):o_.setFromPoints(t).getCenter(i);let n=0;for(let s=0,a=t.length;s<a;s++)n=Math.max(n,i.distanceToSquared(t[s]));return this.radius=Math.sqrt(n),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let i=this.center.distanceToSquared(t);return e.copy(t),i>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;vo.subVectors(t,this.center);let e=vo.lengthSq();if(e>this.radius*this.radius){let i=Math.sqrt(e),n=(i-this.radius)*.5;this.center.addScaledVector(vo,n/i),this.radius+=n}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(dd.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(vo.copy(t.center).add(dd)),this.expandByPoint(vo.copy(t.center).sub(dd))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},l_=0,an=new Jt,pd=new we,ea=new I,$i=new di,xo=new di,kn=new I,eh=new I,ih=new I,Yt=class r extends Gi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:l_++}),this.uuid=pn(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Dx(t)?ba:Ma)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,i=0){this.groups.push({start:t,count:e,materialIndex:i})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let i=this.attributes.normal;if(i!==void 0){let s=new ne().getNormalMatrix(t);i.applyNormalMatrix(s),i.needsUpdate=!0}let n=this.attributes.tangent;return n!==void 0&&(n.transformDirection(t),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return an.makeRotationFromQuaternion(t),this.applyMatrix4(an),this}rotateX(t){return an.makeRotationX(t),this.applyMatrix4(an),this}rotateY(t){return an.makeRotationY(t),this.applyMatrix4(an),this}rotateZ(t){return an.makeRotationZ(t),this.applyMatrix4(an),this}translate(t,e,i){return an.makeTranslation(t,e,i),this.applyMatrix4(an),this}scale(t,e,i){return an.makeScale(t,e,i),this.applyMatrix4(an),this}lookAt(t){return pd.lookAt(t),pd.updateMatrix(),this.applyMatrix4(pd.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(ea).negate(),this.translate(ea.x,ea.y,ea.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let i=[];for(let n=0,s=t.length;n<s;n++){let a=t[n];i.push(a.x,a.y,a.z||0)}this.setAttribute("position",new wt(i,3))}else{let i=Math.min(t.length,e.count);for(let n=0;n<i;n++){let s=t[n];e.setXYZ(n,s.x,s.y,s.z||0)}t.length>e.count&&St("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new di);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let i=0,n=e.length;i<n;i++){let s=e[i];$i.setFromBufferAttribute(s),this.morphTargetsRelative?(eh.addVectors(this.boundingBox.min,$i.min),ih.addVectors(this.boundingBox.max,$i.max),this.boundingBox.expandByPoint(eh),this.boundingBox.expandByPoint(ih)):(this.boundingBox.expandByPoint($i.min),this.boundingBox.expandByPoint($i.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new oi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let i=this.boundingSphere.center;if($i.setFromBufferAttribute(t),e)for(let s=0,a=e.length;s<a;s++){let o=e[s];xo.setFromBufferAttribute(o),this.morphTargetsRelative?(eh.addVectors($i.min,xo.min),ih.addVectors($i.max,xo.max),$i.expandByPoint(eh),$i.expandByPoint(ih)):($i.expandByPoint(xo.min),$i.expandByPoint(xo.max))}$i.getCenter(i);let n=0;for(let s=0,a=t.count;s<a;s++)kn.fromBufferAttribute(t,s),n=Math.max(n,i.distanceToSquared(kn));if(e)for(let s=0,a=e.length;s<a;s++){let o=e[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)kn.fromBufferAttribute(o,c),l&&(ea.fromBufferAttribute(t,c),kn.add(ea)),n=Math.max(n,i.distanceToSquared(kn))}this.boundingSphere.radius=Math.sqrt(n),isNaN(this.boundingSphere.radius)&&Ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let i=e.position,n=e.normal,s=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==i.count)&&(a=new ve(new Float32Array(4*i.count),4),this.setAttribute("tangent",a));let o=[],l=[],c=new Uint8Array(i.count);for(let P=0;P<i.count;P++)o[P]=new I,l[P]=new I;let h=new I,u=new I,f=new I,d=new J,p=new J,g=new J,m=new I,v=new I;function _(P,A,C){c[P]=c[A]=c[C]=1,h.fromBufferAttribute(i,P),u.fromBufferAttribute(i,A),f.fromBufferAttribute(i,C),d.fromBufferAttribute(s,P),p.fromBufferAttribute(s,A),g.fromBufferAttribute(s,C),u.sub(h),f.sub(h),p.sub(d),g.sub(d);let N=1/(p.x*g.y-g.x*p.y);isFinite(N)&&(m.copy(u).multiplyScalar(g.y).addScaledVector(f,-p.y).multiplyScalar(N),v.copy(f).multiplyScalar(p.x).addScaledVector(u,-g.x).multiplyScalar(N),o[P].add(m),o[A].add(m),o[C].add(m),l[P].add(v),l[A].add(v),l[C].add(v))}let S=this.groups;S.length===0&&(S=[{start:0,count:t.count}]);for(let P=0,A=S.length;P<A;++P){let C=S[P],N=C.start,U=C.count;for(let O=N,G=Math.min(t.count,N+U);O<G;O+=3)_(t.getX(O+0),t.getX(O+1),t.getX(O+2))}let y=new I,b=new I,M=new I,x=new I;function w(P){M.fromBufferAttribute(n,P),x.copy(M);let A=o[P];y.copy(A),y.sub(M.multiplyScalar(M.dot(A))).normalize(),y.lengthSq()===0&&(Math.abs(x.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(x,y).normalize()),b.crossVectors(x,A);let N=b.dot(l[P])<0?-1:1;a.setXYZW(P,y.x,y.y,y.z,N)}for(let P=0,A=i.count;P<A;++P)c[P]&&w(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let i=this.getAttribute("normal");if(i===void 0||i.count!==e.count)i=new ve(new Float32Array(e.count*3),3),this.setAttribute("normal",i);else for(let f=0,d=i.count;f<d;f++)i.setXYZ(f,0,0,0);let n=new I,s=new I,a=new I,o=new I,l=new I,c=new I,h=new I,u=new I;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),g=t.getX(f+1),m=t.getX(f+2);n.fromBufferAttribute(e,p),s.fromBufferAttribute(e,g),a.fromBufferAttribute(e,m),h.subVectors(a,s),u.subVectors(n,s),h.cross(u),o.fromBufferAttribute(i,p),l.fromBufferAttribute(i,g),c.fromBufferAttribute(i,m),o.add(h),l.add(h),c.add(h),i.setXYZ(p,o.x,o.y,o.z),i.setXYZ(g,l.x,l.y,l.z),i.setXYZ(m,c.x,c.y,c.z)}else for(let f=0,d=e.count;f<d;f+=3)n.fromBufferAttribute(e,f+0),s.fromBufferAttribute(e,f+1),a.fromBufferAttribute(e,f+2),h.subVectors(a,s),u.subVectors(n,s),h.cross(u),i.setXYZ(f+0,h.x,h.y,h.z),i.setXYZ(f+1,h.x,h.y,h.z),i.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),i.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,i=t.count;e<i;e++)kn.fromBufferAttribute(t,e),kn.normalize(),t.setXYZ(e,kn.x,kn.y,kn.z)}toNonIndexed(){function t(o,l){let c=o.array,h=o.itemSize,u=o.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let g=0,m=l.length;g<m;g++){o.isInterleavedBufferAttribute?d=l[g]*o.data.stride+o.offset:d=l[g]*h;for(let v=0;v<h;v++)f[p++]=c[d++]}return new ve(f,h,u)}if(this.index===null)return St("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new r,i=this.index.array,n=this.attributes;for(let o in n){let l=n[o],c=t(l,i);e.setAttribute(o,c)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=t(f,i);l.push(d)}e.morphAttributes[o]=l}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];e.addGroup(c.start,c.count,c.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(t[c]=l[c]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let i=this.attributes;for(let l in i){let c=i[l];t.data.attributes[l]=c.toJSON(t.data)}let n={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(t.data))}h.length>0&&(n[l]=h,s=!0)}s&&(t.data.morphAttributes=n,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let i=t.index;i!==null&&this.setIndex(i.clone());let n=t.attributes;for(let c in n){let h=n[c];this.setAttribute(c,h.clone(e))}let s=t.morphAttributes;for(let c in s){let h=[],u=s[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[c]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let c=0,h=a.length;c<h;c++){let u=a[c];this.addGroup(u.start,u.count,u.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=t.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},vr=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=Dc,this.updateRanges=[],this.version=0,this.uuid=pn()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,i){t*=this.stride,i*=e.stride;for(let n=0,s=this.stride;n<s;n++)this.array[t+n]=e.array[i+n];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=$m(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let i=new this.array.constructor(t.arrayBuffers[e]),n=new this.constructor(i,this.stride);return n.setUsage(this.usage),n}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=$m(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let i={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return i.usage=this.usage,i}};function $m(r){return r.buffer._uuid===void 0&&(r.buffer._uuid=pn()),r.byteOffset===0&&r.byteLength===r.buffer.byteLength?r.buffer._uuid:r.buffer._uuid+":"+r.byteOffset+":"+r.byteLength}var Ni=new I,Os=class r{constructor(t,e,i,n=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=i,this.normalized=n,this._normalizationScale=t!==void 0?Sf(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,i=this.data.count;e<i;e++)Ni.fromBufferAttribute(this,e),Ni.applyMatrix4(t),this.setXYZ(e,Ni.x,Ni.y,Ni.z);return this}applyNormalMatrix(t){for(let e=0,i=this.count;e<i;e++)Ni.fromBufferAttribute(this,e),Ni.applyNormalMatrix(t),this.setXYZ(e,Ni.x,Ni.y,Ni.z);return this}transformDirection(t){for(let e=0,i=this.count;e<i;e++)Ni.fromBufferAttribute(this,e),Ni.transformDirection(t),this.setXYZ(e,Ni.x,Ni.y,Ni.z);return this}getComponent(t,e){let i=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(i=this._denormalize(i)),i}setComponent(t,e,i){return this.normalized&&(i=this._normalize(i)),this.data.array[t*this.data.stride+this.offset+e]=i,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=i,this}setXYZ(t,e,i,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this}setXYZW(t,e,i,n,s){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),i=this._normalize(i),n=this._normalize(n),s=this._normalize(s)),this.data.array[t+0]=e,this.data.array[t+1]=i,this.data.array[t+2]=n,this.data.array[t+3]=s,this}clone(t){if(t===void 0){ya("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[n+s])}return new ve(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new r(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){ya("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let i=0;i<this.count;i++){let n=i*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)e.push(this.data.array[n+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Rp(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Cp(t,this.data.array)}},md=new I,c_=new I,h_=new ne,Si=class{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,i,n){return this.normal.set(t,e,i),this.constant=n,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,i){let n=md.subVectors(i,e).cross(c_.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(n,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,i=!0){let n=t.delta(md),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/s;return i===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(n,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),i=this.distanceToPoint(t.end);return e<0&&i>0||i<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let i=e||h_.getNormalMatrix(t),n=this.coplanarPoint(md).applyMatrix4(t),s=this.normal.applyMatrix3(i).normalize();return this.constant=-n.dot(s),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},u_=0,ci=class extends Gi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:u_++}),this.uuid=pn(),this.name="",this.type="Material",this.blending=ps,this.side=Dn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Qu,this.blendDst=tf,this.blendEquation=Xs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new lt(0,0,0),this.blendAlpha=0,this.depthFunc=ur,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=yp,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Co,this.stencilZFail=Co,this.stencilZPass=Co,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let i=t[e];if(i===void 0){St(`Material: parameter '${e}' has value of undefined.`);continue}let n=this[e];if(n===void 0){St(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}n&&n.isColor?n.set(i):n&&n.isVector2&&i&&i.isVector2||n&&n.isEuler&&i&&i.isEuler||n&&n.isVector3&&i&&i.isVector3?n.copy(i):this[e]=i}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let i={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};i.uuid=this.uuid,i.type=this.type,i.blending=this.blending,i.side=this.side,i.shadowSide=this.shadowSide,i.vertexColors=this.vertexColors,i.opacity=this.opacity,i.transparent=this.transparent,i.blendSrc=this.blendSrc,i.blendDst=this.blendDst,i.blendEquation=this.blendEquation,i.blendSrcAlpha=this.blendSrcAlpha,i.blendDstAlpha=this.blendDstAlpha,i.blendEquationAlpha=this.blendEquationAlpha,i.blendColor=this.blendColor.getHex(),i.blendAlpha=this.blendAlpha,i.depthFunc=this.depthFunc,i.depthTest=this.depthTest,i.depthWrite=this.depthWrite,i.colorWrite=this.colorWrite,i.clipIntersection=this.clipIntersection,i.clipShadows=this.clipShadows,i.stencilWriteMask=this.stencilWriteMask,i.stencilFunc=this.stencilFunc,i.stencilRef=this.stencilRef,i.stencilFuncMask=this.stencilFuncMask,i.stencilFail=this.stencilFail,i.stencilZFail=this.stencilZFail,i.stencilZPass=this.stencilZPass,i.stencilWrite=this.stencilWrite,i.polygonOffset=this.polygonOffset,i.polygonOffsetFactor=this.polygonOffsetFactor,i.polygonOffsetUnits=this.polygonOffsetUnits,i.dithering=this.dithering,i.alphaTest=this.alphaTest,i.alphaHash=this.alphaHash,i.alphaToCoverage=this.alphaToCoverage,i.premultipliedAlpha=this.premultipliedAlpha,i.forceSinglePass=this.forceSinglePass,i.allowOverride=this.allowOverride,i.visible=this.visible,i.toneMapped=this.toneMapped,i.name=this.name,this.color&&this.color.isColor&&(i.color=this.color.getHex()),this.roughness!==void 0&&(i.roughness=this.roughness),this.metalness!==void 0&&(i.metalness=this.metalness),this.sheen!==void 0&&(i.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(i.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(i.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(i.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(i.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(i.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(i.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(i.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(i.shininess=this.shininess),this.clearcoat!==void 0&&(i.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(i.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(i.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(i.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(i.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(i.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(i.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,i.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(i.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(i.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(i.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(i.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(i.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(i.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(i.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(i.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(i.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(i.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(i.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(i.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(i.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(i.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(i.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(i.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(i.lightMap=this.lightMap.toJSON(t).uuid,i.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(i.aoMap=this.aoMap.toJSON(t).uuid,i.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(i.bumpMap=this.bumpMap.toJSON(t).uuid,i.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(i.normalMap=this.normalMap.toJSON(t).uuid,i.normalMapType=this.normalMapType,i.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(i.displacementMap=this.displacementMap.toJSON(t).uuid,i.displacementScale=this.displacementScale,i.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(i.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(i.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(i.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(i.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(i.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(i.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(i.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(i.combine=this.combine)),this.envMapRotation!==void 0&&(i.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(i.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(i.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(i.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(i.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(i.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(i.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(i.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(i.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(i.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(i.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(i.size=this.size),this.sizeAttenuation!==void 0&&(i.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(i.clippingPlanes=this.clippingPlanes.map(s=>s.toJSON())),this.rotation!==void 0&&(i.rotation=this.rotation),this.depthPacking!==void 0&&(i.depthPacking=this.depthPacking),this.linewidth!==void 0&&(i.linewidth=this.linewidth),this.linecap!==void 0&&(i.linecap=this.linecap),this.linejoin!==void 0&&(i.linejoin=this.linejoin),this.dashSize!==void 0&&(i.dashSize=this.dashSize),this.gapSize!==void 0&&(i.gapSize=this.gapSize),this.scale!==void 0&&(i.scale=this.scale),this.wireframe!==void 0&&(i.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(i.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(i.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(i.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(i.flatShading=this.flatShading),this.fog!==void 0&&(i.fog=this.fog),Object.keys(this.userData).length>0&&(i.userData=this.userData);function n(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(e){let s=n(t.textures),a=n(t.images);s.length>0&&(i.textures=s),a.length>0&&(i.images=a)}return i}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new lt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(i=>new Si().fromJSON(i))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let i=t.normalScale;Array.isArray(i)===!1&&(i=[i,i]),this.normalScale=new J().fromArray(i)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new J().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,i=null;if(e!==null){let n=e.length;i=new Array(n);for(let s=0;s!==n;++s)i[s]=e[s].clone()}return this.clippingPlanes=i,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},wa=class extends ci{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new lt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},ia,_o=new I,na=new I,sa=new I,ra=new J,yo=new J,iv=new Jt,nh=new I,So=new I,sh=new I,Jm=new J,gd=new J,jm=new J,Wo=class extends we{constructor(t=new wa){if(super(),this.isSprite=!0,this.type="Sprite",ia===void 0){ia=new Yt;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),i=new vr(e,5);ia.setIndex([0,1,2,0,2,3]),ia.setAttribute("position",new Os(i,3,0,!1)),ia.setAttribute("uv",new Os(i,2,3,!1))}this.geometry=ia,this.material=t,this.center=new J(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&Ot('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),na.setFromMatrixScale(this.matrixWorld),iv.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),sa.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&na.multiplyScalar(-sa.z);let i=this.material.rotation,n,s;i!==0&&(s=Math.cos(i),n=Math.sin(i));let a=this.center;rh(nh.set(-.5,-.5,0),sa,a,na,n,s),rh(So.set(.5,-.5,0),sa,a,na,n,s),rh(sh.set(.5,.5,0),sa,a,na,n,s),Jm.set(0,0),gd.set(1,0),jm.set(1,1);let o=t.ray.intersectTriangle(nh,So,sh,!1,_o);if(o===null&&(rh(So.set(-.5,.5,0),sa,a,na,n,s),gd.set(0,1),o=t.ray.intersectTriangle(nh,sh,So,!1,_o),o===null))return;let l=t.ray.origin.distanceTo(_o);l<t.near||l>t.far||e.push({distance:l,point:_o.clone(),uv:Fs.getInterpolation(_o,nh,So,sh,Jm,gd,jm,new J),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function rh(r,t,e,i,n,s){ra.subVectors(r,e).addScalar(.5).multiply(i),n!==void 0?(yo.x=s*ra.x-n*ra.y,yo.y=n*ra.x+s*ra.y):yo.copy(ra),r.copy(t),r.x+=yo.x,r.y+=yo.y,r.applyMatrix4(iv)}var ah=new I,Qm=new I,qo=class extends we{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(t){super.copy(t,!1);let e=t.levels;for(let i=0,n=e.length;i<n;i++){let s=e[i];this.addLevel(s.object.clone(),s.distance,s.hysteresis)}return this.autoUpdate=t.autoUpdate,this.transition=t.transition,this}addLevel(t,e=0,i=0){e=Math.abs(e);let n=this.levels,s;for(s=0;s<n.length&&!(e<n[s].distance);s++);return n.splice(s,0,{distance:e,hysteresis:i,object:t}),this.add(t),this}removeLevel(t){let e=this.levels;for(let i=0;i<e.length;i++)if(e[i].distance===t){let n=e.splice(i,1);return this.remove(n[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(t){let e=this.levels;if(e.length>0){let i,n;for(i=1,n=e.length;i<n;i++){let s=e[i].distance;if(e[i].object.visible&&this.transition===!1&&(s-=s*e[i].hysteresis),t<s)break}return e[i-1].object}return null}raycast(t,e){if(this.levels.length>0){ah.setFromMatrixPosition(this.matrixWorld);let n=t.ray.origin.distanceTo(ah);this.getObjectForDistance(n).raycast(t,e)}}update(t){let e=this.levels;if(e.length>1){ah.setFromMatrixPosition(t.matrixWorld),Qm.setFromMatrixPosition(this.matrixWorld);let i=ah.distanceTo(Qm)/t.zoom;e[0].object.visible=!0;let n,s;for(n=1,s=e.length;n<s;n++){let a=e[n].distance;if(e[n].object.visible&&this.transition===!1&&(a-=a*e[n].hysteresis),i>=a)e[n-1].object.visible=!1,e[n].object.visible=!0;else break}if(this._currentLevel=n-1,this._transitionProgress=0,this.transition===!0&&n<s&&e[n].hysteresis>0){let a=e[n].distance,o=a*(1-Math.min(e[n].hysteresis,1));i>o&&(e[n].object.visible=!0,this._transitionProgress=(i-o)/(a-o),n++)}for(;n<s;n++)e[n].object.visible=!1}}toJSON(t){let e=super.toJSON(t);e.object.autoUpdate=this.autoUpdate,e.object.transition=this.transition,e.object.levels=[];let i=this.levels;for(let n=0,s=i.length;n<s;n++){let a=i[n];e.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return e}},as=new I,vd=new I,oh=new I,lh=new I,hs=class{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,as)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let i=e.dot(this.direction);return i<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,i)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=as.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(as.copy(this.origin).addScaledVector(this.direction,e),as.distanceToSquared(t))}distanceSqToSegment(t,e,i,n){vd.copy(t).add(e).multiplyScalar(.5),oh.copy(e).sub(t).normalize(),lh.copy(this.origin).sub(vd);let s=t.distanceTo(e)*.5,a=-this.direction.dot(oh),o=lh.dot(this.direction),l=-lh.dot(oh),c=lh.lengthSq(),h=Math.abs(1-a*a),u,f,d,p;if(h>0)if(u=a*l-o,f=a*o-l,p=s*h,u>=0)if(f>=-p)if(f<=p){let g=1/h;u*=g,f*=g,d=u*(u+a*f+2*o)+f*(a*u+f+2*l)+c}else f=s,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f=-s,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-a*s+o)),f=u>0?-s:Math.min(Math.max(-s,-l),s),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-s,-l),s),d=f*(f+2*l)+c):(u=Math.max(0,-(a*s+o)),f=u>0?s:Math.min(Math.max(-s,-l),s),d=-u*u+f*(f+2*l)+c);else f=a>0?-s:s,u=Math.max(0,-(a*f+o)),d=-u*u+f*(f+2*l)+c;return i&&i.copy(this.origin).addScaledVector(this.direction,u),n&&n.copy(vd).addScaledVector(oh,f),d}intersectSphere(t,e){if(t.radius<0)return null;as.subVectors(t.center,this.origin);let i=as.dot(this.direction),n=as.dot(as)-i*i,s=t.radius*t.radius;if(n>s)return null;let a=Math.sqrt(s-n),o=i-a,l=i+a;return l<0?null:o<0?this.at(l,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let i=-(this.origin.dot(t.normal)+t.constant)/e;return i>=0?i:null}intersectPlane(t,e){let i=this.distanceToPlane(t);return i===null?null:this.at(i,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let i,n,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(i=(t.min.x-f.x)*c,n=(t.max.x-f.x)*c):(i=(t.max.x-f.x)*c,n=(t.min.x-f.x)*c),h>=0?(s=(t.min.y-f.y)*h,a=(t.max.y-f.y)*h):(s=(t.max.y-f.y)*h,a=(t.min.y-f.y)*h),i>a||s>n||((s>i||isNaN(i))&&(i=s),(a<n||isNaN(n))&&(n=a),u>=0?(o=(t.min.z-f.z)*u,l=(t.max.z-f.z)*u):(o=(t.max.z-f.z)*u,l=(t.min.z-f.z)*u),i>l||o>n)||((o>i||i!==i)&&(i=o),(l<n||n!==n)&&(n=l),n<0)?null:this.at(i>=0?i:n,e)}intersectsBox(t){return this.intersectBox(t,as)!==null}intersectTriangle(t,e,i,n,s){let a=this.origin,o=this.direction,l=o.x,c=o.y,h=o.z,u=t.x-a.x,f=t.y-a.y,d=t.z-a.z,p=e.x-a.x,g=e.y-a.y,m=e.z-a.z,v=i.x-a.x,_=i.y-a.y,S=i.z-a.z,y=Math.abs(l),b=Math.abs(c),M=Math.abs(h),x,w,P,A,C,N,U,O,G,q,k,Q;if(y>=b&&y>=M?(P=l,N=u,G=p,Q=v,l>=0?(x=c,w=h,A=f,C=d,U=g,O=m,q=_,k=S):(x=h,w=c,A=d,C=f,U=m,O=g,q=S,k=_)):b>=M?(P=c,N=f,G=g,Q=_,c>=0?(x=h,w=l,A=d,C=u,U=m,O=p,q=S,k=v):(x=l,w=h,A=u,C=d,U=p,O=m,q=v,k=S)):(P=h,N=d,G=m,Q=S,h>=0?(x=l,w=c,A=u,C=f,U=p,O=g,q=v,k=_):(x=c,w=l,A=f,C=u,U=g,O=p,q=_,k=v)),P===0)return null;let V=x/P,tt=w/P,ut=1/P,Et=A-V*N,Kt=C-tt*N,Y=U-V*G,ft=O-tt*G,Rt=q-V*Q,kt=k-tt*Q,xt=Rt*ft-kt*Y,Gt=Et*kt-Kt*Rt,ze=Y*Kt-ft*Et;if(n){if(xt<0||Gt<0||ze<0)return null}else if((xt<0||Gt<0||ze<0)&&(xt>0||Gt>0||ze>0))return null;let qt=xt+Gt+ze;if(qt===0)return null;let le=ut*(xt*N+Gt*G+ze*Q);return(qt>0?le<0:le>0)?null:this.at(le/qt,s)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},un=class extends ci{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.combine=Ja,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},t0=new Jt,ir=new hs,ch=new oi,e0=new I,hh=new I,uh=new I,fh=new I,i0=new I,n0=new I,s0=new I,dh=new J,ph=new J,mh=new J,xd=new ae,gh=new ae,r0=new I,vh=new I,fe=class extends we{constructor(t=new Yt,e=new un){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=n.length;s<a;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,i){let n=this.geometry,s=n.attributes[t],a=n.morphAttributes[t],o=n.morphTargetsRelative;i.fromBufferAttribute(s,e);let l=this.morphTargetInfluences;if(a&&l){gh.setScalar(0);for(let c=0,h=a.length;c<h;c++){let u=l[c];u!==0&&(xd.fromBufferAttribute(a[c],e),o?gh.addScaledVector(xd,u):gh.addScaledVector(xd.sub(i),u))}i.add(gh)}return i}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.material,s=this.matrixWorld;n!==void 0&&(i.boundingSphere===null&&i.computeBoundingSphere(),ch.copy(i.boundingSphere),ch.applyMatrix4(s),ir.copy(t.ray).recast(t.near),!(ch.containsPoint(ir.origin)===!1&&(ir.intersectSphere(ch,e0)===null||ir.origin.distanceToSquared(e0)>(t.far-t.near)**2))&&(t0.copy(s).invert(),ir.copy(t.ray).applyMatrix4(t0),!(i.boundingBox!==null&&ir.intersectsBox(i.boundingBox)===!1)&&this._computeIntersections(t,e,ir)))}_computeIntersections(t,e,i){let n,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,u=s.attributes.normal,f=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,g=f.length;p<g;p++){let m=f[p],v=a[m.materialIndex],_=Math.max(m.start,d.start),S=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let y=_,b=S;y<b;y+=3){let M=o.getX(y),x=o.getX(y+1),w=o.getX(y+2);n=xh(this,v,t,i,c,h,u,M,x,w),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),g=Math.min(o.count,d.start+d.count);for(let m=p,v=g;m<v;m+=3){let _=o.getX(m),S=o.getX(m+1),y=o.getX(m+2);n=xh(this,a,t,i,c,h,u,_,S,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}else if(l!==void 0)if(Array.isArray(a))for(let p=0,g=f.length;p<g;p++){let m=f[p],v=a[m.materialIndex],_=Math.max(m.start,d.start),S=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));for(let y=_,b=S;y<b;y+=3){let M=y,x=y+1,w=y+2;n=xh(this,v,t,i,c,h,u,M,x,w),n&&(n.faceIndex=Math.floor(y/3),n.face.materialIndex=m.materialIndex,e.push(n))}}else{let p=Math.max(0,d.start),g=Math.min(l.count,d.start+d.count);for(let m=p,v=g;m<v;m+=3){let _=m,S=m+1,y=m+2;n=xh(this,a,t,i,c,h,u,_,S,y),n&&(n.faceIndex=Math.floor(m/3),e.push(n))}}}};function f_(r,t,e,i,n,s,a,o){let l;if(t.side===hi?l=i.intersectTriangle(a,s,n,!0,o):l=i.intersectTriangle(n,s,a,t.side===Dn,o),l===null)return null;vh.copy(o),vh.applyMatrix4(r.matrixWorld);let c=e.ray.origin.distanceTo(vh);return c<e.near||c>e.far?null:{distance:c,point:vh.clone(),object:r}}function xh(r,t,e,i,n,s,a,o,l,c){r.getVertexAttribute("position",o,hh),r.getVertexAttribute("position",l,uh),r.getVertexAttribute("position",c,fh);let h=f_(r,t,e,i,hh,uh,fh,r0);if(h){let u=new I;Fs.getBarycoord(r0,hh,uh,fh,u),n&&(r.getVertexAttribute("uv",o,dh),r.getVertexAttribute("uv",l,ph),r.getVertexAttribute("uv",c,mh),h.uv=new J().addScaledVector(dh,u.x).addScaledVector(ph,u.y).addScaledVector(mh,u.z)),s&&(r.getVertexAttribute("uv1",o,dh),r.getVertexAttribute("uv1",l,ph),r.getVertexAttribute("uv1",c,mh),h.uv1=new J().addScaledVector(dh,u.x).addScaledVector(ph,u.y).addScaledVector(mh,u.z)),a&&(r.getVertexAttribute("normal",o,i0),r.getVertexAttribute("normal",l,n0),r.getVertexAttribute("normal",c,s0),h.normal=new I().addScaledVector(i0,u.x).addScaledVector(n0,u.y).addScaledVector(s0,u.z),h.normal.dot(i.direction)>0&&h.normal.multiplyScalar(-1));let f={a:o,b:l,c,normal:new I,materialIndex:0};Fs.getNormal(hh,uh,fh,f.normal),h.face=f,h.barycoord=u}return h}var Mo=new ae,a0=new ae,o0=new ae,l0=new ae,bo=new ae,_h=new I,_d=new oi,c0=new Jt,yd=new hs,Xo=class extends fe{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=Vh,this.bindMatrix=new Jt,this.bindMatrixInverse=new Jt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new di),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,_h),this.boundingBox.expandByPoint(_h)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new oi),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let i=0;i<e.count;i++)this.getVertexPosition(i,_h),this.boundingSphere.expandByPoint(_h)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let i=this.material,n=this.matrixWorld;i!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),_d.copy(this.boundingSphere),_d.applyMatrix4(n),t.ray.intersectsSphere(_d)!==!1&&(c0.copy(n).invert(),yd.copy(t.ray).applyMatrix4(c0),!(this.boundingBox!==null&&yd.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,yd)))}getVertexAttribute(t,e,i){return super.getVertexAttribute(t,e,i),t==="position"?this.applyBoneTransform(e,i):(t==="normal"||t==="tangent")&&(bo.set(i.x,i.y,i.z,0),this.applyBoneTransform(e,bo),i.x=bo.x,i.y=bo.y,i.z=bo.z),i}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new ae,e=this.geometry.attributes.skinWeight;for(let i=0,n=e.count;i<n;i++){t.fromBufferAttribute(e,i);let s=1/t.manhattanLength();s!==1/0?t.multiplyScalar(s):t.set(1,0,0,0),e.setXYZW(i,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===Vh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===pp?this.bindMatrixInverse.copy(this.bindMatrix).invert():St("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let i=this.skeleton,n=this.geometry;a0.fromBufferAttribute(n.attributes.skinIndex,t),o0.fromBufferAttribute(n.attributes.skinWeight,t),e.isVector4?(Mo.copy(e),e.set(0,0,0,0)):(Mo.set(e.x,e.y,e.z,1),e.set(0,0,0)),Mo.applyMatrix4(this.bindMatrix);for(let s=0;s<4;s++){let a=o0.getComponent(s);if(a!==0){let o=a0.getComponent(s);l0.copy(Mo).applyMatrix4(i.boneInverses[o]).applyMatrix4(i.bones[o].matrixWorld),e.addScaledVector(l0,a)}}return e.isVector4&&(e.w=Mo.w),e.applyMatrix4(this.bindMatrixInverse)}},Ta=class extends we{constructor(){super(),this.isBone=!0,this.type="Bone"}},li=class extends Qe{constructor(t=null,e=1,i=1,n,s,a,o,l,c=He,h=He,u,f){super(null,a,o,l,c,h,n,s,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:i},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},h0=new Jt,d_=new Jt,Yo=class r{constructor(t=[],e=[]){this.uuid=pn(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){St("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let i=0,n=this.bones.length;i<n;i++)this.boneInverses.push(new Jt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let i=new Jt;this.bones[t]&&i.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(i)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&i.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let i=this.bones[t];i&&(i.parent&&i.parent.isBone?(i.matrix.copy(i.parent.matrixWorld).invert(),i.matrix.multiply(i.matrixWorld)):i.matrix.copy(i.matrixWorld),i.matrix.decompose(i.position,i.quaternion,i.scale))}}update(){let t=this.bones,e=this.boneInverses,i=this.boneMatrices,n=this.boneTexture;for(let s=0,a=t.length;s<a;s++){let o=t[s]?t[s].matrixWorld:d_;h0.multiplyMatrices(o,e[s]),h0.toArray(i,s*16)}n!==null&&(n.needsUpdate=!0)}clone(){return new r(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let i=new li(e,t,t,xi,bi);return i.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=i,this}getBoneByName(t){for(let e=0,i=this.bones.length;e<i;e++){let n=this.bones[e];if(n.name===t)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let i=0,n=t.bones.length;i<n;i++){let s=t.bones[i],a=e[s];a===void 0&&(St("Skeleton: No bone found with UUID:",s),a=new Ta),this.bones.push(a),this.boneInverses.push(new Jt().fromArray(t.boneInverses[i]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,i=this.boneInverses;for(let n=0,s=e.length;n<s;n++){let a=e[n];t.bones.push(a.uuid);let o=i[n];t.boneInverses.push(o.toArray())}return t}},Vi=class extends ve{constructor(t,e,i,n=1){super(t,e,i),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},aa=new Jt,u0=new Jt,yh=[],f0=new di,p_=new Jt,wo=new fe,To=new oi,us=class extends fe{constructor(t,e,i){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Vi(new Float32Array(i*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=i,this.boundingBox=null,this.boundingSphere=null;for(let n=0;n<i;n++)this.setMatrixAt(n,p_)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new di),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,aa),f0.copy(t.boundingBox).applyMatrix4(aa),this.boundingBox.union(f0)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new oi),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let i=0;i<e;i++)this.getMatrixAt(i,aa),To.copy(t.boundingSphere).applyMatrix4(aa),this.boundingSphere.union(To)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let i=e.morphTargetInfluences,n=this.morphTexture.source.data.data,s=i.length+1,a=t*s+1;for(let o=0;o<i.length;o++)i[o]=n[a+o]}raycast(t,e){let i=this.matrixWorld,n=this.count;if(wo.geometry=this.geometry,wo.material=this.material,wo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),To.copy(this.boundingSphere),To.applyMatrix4(i),t.ray.intersectsSphere(To)!==!1))for(let s=0;s<n;s++){this.getMatrixAt(s,aa),u0.multiplyMatrices(i,aa),wo.matrixWorld=u0,wo.raycast(t,yh);for(let a=0,o=yh.length;a<o;a++){let l=yh[a];l.instanceId=s,l.object=this,e.push(l)}yh.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Vi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let i=e.morphTargetInfluences,n=i.length+1;this.morphTexture===null&&(this.morphTexture=new li(new Float32Array(n*this.count),n,this.count,Dr,bi));let s=this.morphTexture.source.data.data,a=0;for(let c=0;c<i.length;c++)a+=i[c];let o=this.geometry.morphTargetsRelative?1:1-a,l=n*t;return s[l]=o,s.set(i,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},nr=new oi,m_=new J(.5,.5),Sh=new I,Wn=class{constructor(t=new Si,e=new Si,i=new Si,n=new Si,s=new Si,a=new Si){this.planes=[t,e,i,n,s,a]}set(t,e,i,n,s,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(i),o[3].copy(n),o[4].copy(s),o[5].copy(a),this}copy(t){let e=this.planes;for(let i=0;i<6;i++)e[i].copy(t.planes[i]);return this}setFromProjectionMatrix(t,e=Hi,i=!1){let n=this.planes,s=t.elements,a=s[0],o=s[1],l=s[2],c=s[3],h=s[4],u=s[5],f=s[6],d=s[7],p=s[8],g=s[9],m=s[10],v=s[11],_=s[12],S=s[13],y=s[14],b=s[15];if(n[0].setComponents(c-a,d-h,v-p,b-_).normalize(),n[1].setComponents(c+a,d+h,v+p,b+_).normalize(),n[2].setComponents(c+o,d+u,v+g,b+S).normalize(),n[3].setComponents(c-o,d-u,v-g,b-S).normalize(),i)n[4].setComponents(l,f,m,y).normalize(),n[5].setComponents(c-l,d-f,v-m,b-y).normalize();else if(n[4].setComponents(c-l,d-f,v-m,b-y).normalize(),e===Hi)n[5].setComponents(c+l,d+f,v+m,b+y).normalize();else if(e===Ns)n[5].setComponents(l,f,m,y).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),nr.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),nr.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(nr)}intersectsSprite(t){nr.center.set(0,0,0);let e=m_.distanceTo(t.center);return nr.radius=.7071067811865476+e,nr.applyMatrix4(t.matrixWorld),this.intersectsSphere(nr)}intersectsSphere(t){let e=this.planes,i=t.center,n=-t.radius;for(let s=0;s<6;s++)if(e[s].distanceToPoint(i)<n)return!1;return!0}intersectsBox(t){let e=this.planes;for(let i=0;i<6;i++){let n=e[i];if(Sh.x=n.normal.x>0?t.max.x:t.min.x,Sh.y=n.normal.y>0?t.max.y:t.min.y,Sh.z=n.normal.z>0?t.max.z:t.min.z,n.distanceToPoint(Sh)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let i=0;i<6;i++)if(e[i].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},d0=new Jt,Ea=class r{constructor(){this.coordinateSystem=Hi,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,i=this._frustums;for(let n=0;n<e.length;n++){let s=e[n];d0.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse),i[n]===void 0&&(i[n]=new Wn),i[n].setFromProjectionMatrix(d0,s.coordinateSystem,s.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let i=0;i<this._count;i++)if(e[i].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,i=t._frustums;for(let n=0;n<t._count;n++)e[n]===void 0&&(e[n]=new Wn),e[n].copy(i[n]);return this._count=t._count,this}clone(){return new r().copy(this)}};function g_(r,t){return r-t}function v_(r,t){return r.z-t.z}function x_(r,t){return t.z-r.z}var Ud=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,i,n){let s=this.pool,a=this.list;this.index>=s.length&&s.push({start:-1,count:-1,z:-1,index:-1});let o=s[this.index];a.push(o),this.index++,o.start=t,o.count=e,o.z=i,o.index=n}reset(){this.list.length=0,this.index=0}},ki=new Jt,__=new lt(1,1,1),y_=new Wn,S_=new Ea,Mh=new di,Hn=new oi,Sd=new I,p0=new I,m0=new I,M_=new I,Md=new Ud,Ci=new fe,bh=[];function b_(r,t,e=0){let i=t.itemSize;if(r.isInterleavedBufferAttribute||r.array.constructor!==t.array.constructor){let n=r.count;for(let s=0;s<n;s++)for(let a=0;a<i;a++)t.setComponent(s+e,a,r.getComponent(s,a))}else t.array.set(r.array,e*i);t.needsUpdate=!0}function Gn(r,t){if(r.constructor!==t.constructor){let e=Math.min(r.length,t.length);for(let i=0;i<e;i++)t[i]=r[i]}else{let e=Math.min(r.length,t.length);t.set(new r.constructor(r.buffer,0,e))}}var Zo=class extends fe{constructor(t,e,i=e*2,n){super(new Yt,n),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=i,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(t),this._mergedDrawStarts=new Int32Array(t),this._mergedDrawInstanceCounts=new Int32Array(t),this._mergedDrawCount=0,this._matricesTexture=null,this._colorsTexture=null,this._indirectTexture=this._createIndirectTexture(),this._indirectTextures=[],this._previousMatricesTexture=null,this._initMatricesTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_getIndirectTexture(t){if(t===0)return this._indirectTexture;let e=this._indirectTextures,i=e[t-1];return i===void 0&&(i=this._createIndirectTexture(),e[t-1]=i),i}_createIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t);return new li(e,t,t,Qa,en)}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),i=new li(e,t,t,xi,bi);this._matricesTexture=i}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),i=new li(e,t,t,xi,bi);i.colorSpace=ge.workingColorSpace,this._colorsTexture=i}_initializeGeometry(t){let e=this.geometry,i=this._maxVertexCount,n=this._maxIndexCount;if(this._geometryInitialized===!1){for(let s in t.attributes){let a=t.getAttribute(s),{array:o,itemSize:l,normalized:c}=a,h=new o.constructor(i*l),u=new ve(h,l,c);e.setAttribute(s,u)}if(t.getIndex()!==null){let s=i>65535?new Uint32Array(n):new Uint16Array(n);e.setIndex(new ve(s,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let i in e.attributes){if(!t.hasAttribute(i))throw new Error(`THREE.BatchedMesh: Added geometry missing "${i}". All geometries must have consistent attributes.`);let n=t.getAttribute(i),s=e.getAttribute(i);if(n.itemSize!==s.itemSize||n.normalized!==s.normalized)throw new Error(`THREE.BatchedMesh: Added geometry attribute "${i}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(t){let e=this._instanceInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${t}. Instance is either out of range or has been deleted.`)}validateGeometryId(t){let e=this._geometryInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${t}. Geometry is either out of range or has been deleted.`)}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new di);let t=this.boundingBox,e=this._instanceInfo;t.makeEmpty();for(let i=0,n=e.length;i<n;i++){if(e[i].active===!1)continue;let s=e[i].geometryIndex;this.getMatrixAt(i,ki),this.getBoundingBoxAt(s,Mh).applyMatrix4(ki),t.union(Mh)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new oi);let t=this.boundingSphere,e=this._instanceInfo;t.makeEmpty();for(let i=0,n=e.length;i<n;i++){if(e[i].active===!1)continue;let s=e[i].geometryIndex;this.getMatrixAt(i,ki),this.getBoundingSphereAt(s,Hn).applyMatrix4(ki),t.union(Hn)}}addInstance(t){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let i={visible:!0,active:!0,geometryIndex:t},n=null;this._availableInstanceIds.length>0?(n=Fm(this._availableInstanceIds),this._instanceInfo[n]=i):(n=this._instanceInfo.length,this._instanceInfo.push(i));let s=this._matricesTexture;ki.identity().toArray(s.image.data,n*16),s.needsUpdate=!0;let a=this._colorsTexture;return a&&(__.toArray(a.image.data,n*4),a.needsUpdate=!0),this._visibilityChanged=!0,n}addGeometry(t,e=-1,i=-1){this._initializeGeometry(t),this._validateGeometry(t);let n={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},s=this._geometryInfo;n.vertexStart=this._nextVertexStart,n.reservedVertexCount=e===-1?t.getAttribute("position").count:e;let a=t.getIndex();if(a!==null&&(n.indexStart=this._nextIndexStart,n.reservedIndexCount=i===-1?a.count:i),n.indexStart!==-1&&n.indexStart+n.reservedIndexCount>this._maxIndexCount||n.vertexStart+n.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let l;return this._availableGeometryIds.length>0?(l=Fm(this._availableGeometryIds),s[l]=n):(l=this._geometryCount,this._geometryCount++,s.push(n)),this.setGeometryAt(l,t),this._nextIndexStart=n.indexStart+n.reservedIndexCount,this._nextVertexStart=n.vertexStart+n.reservedVertexCount,l}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let i=this.geometry,n=i.getIndex()!==null,s=i.getIndex(),a=e.getIndex(),o=this._geometryInfo[t];if(n&&a.count>o.reservedIndexCount||e.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let l=o.vertexStart,c=o.reservedVertexCount;o.vertexCount=e.getAttribute("position").count;for(let h in i.attributes){let u=e.getAttribute(h),f=i.getAttribute(h);b_(u,f,l);let d=u.itemSize;for(let p=u.count,g=c;p<g;p++){let m=l+p;for(let v=0;v<d;v++)f.setComponent(m,v,0)}f.needsUpdate=!0,f.addUpdateRange(l*d,c*d)}if(n){let h=o.indexStart,u=o.reservedIndexCount;o.indexCount=e.getIndex().count;for(let f=0;f<a.count;f++)s.setX(h+f,l+a.getX(f));for(let f=a.count,d=u;f<d;f++)s.setX(h+f,l);s.needsUpdate=!0,s.addUpdateRange(h,o.reservedIndexCount)}return o.start=n?o.indexStart:o.vertexStart,o.count=n?o.indexCount:o.vertexCount,o.boundingBox=null,e.boundingBox!==null&&(o.boundingBox=e.boundingBox.clone()),o.boundingSphere=null,e.boundingSphere!==null&&(o.boundingSphere=e.boundingSphere.clone()),this._visibilityChanged=!0,t}deleteGeometry(t){let e=this._geometryInfo;if(t>=e.length||e[t].active===!1)return this;let i=this._instanceInfo;for(let n=0,s=i.length;n<s;n++)i[n].active&&i[n].geometryIndex===t&&this.deleteInstance(n);return e[t].active=!1,Um(this._availableGeometryIds,t),this._visibilityChanged=!0,this}deleteInstance(t){return this.validateInstanceId(t),this._instanceInfo[t].active=!1,Um(this._availableInstanceIds,t),this._visibilityChanged=!0,this}optimize(){let t=0,e=0,i=this._geometryInfo,n=i.map((a,o)=>o).sort((a,o)=>i[a].vertexStart-i[o].vertexStart),s=this.geometry;for(let a=0,o=i.length;a<o;a++){let l=n[a],c=i[l];if(c.active!==!1){if(s.index!==null){if(c.indexStart!==e){let{indexStart:h,vertexStart:u,reservedIndexCount:f}=c,d=s.index,p=d.array,g=t-u;for(let m=h;m<h+f;m++)p[m]=p[m]+g;d.array.copyWithin(e,h,h+f),d.addUpdateRange(e,f),d.needsUpdate=!0,c.indexStart=e}e+=c.reservedIndexCount}if(c.vertexStart!==t){let{vertexStart:h,reservedVertexCount:u}=c,f=s.attributes;for(let d in f){let p=f[d],{array:g,itemSize:m}=p;g.copyWithin(t*m,h*m,(h+u)*m),p.addUpdateRange(t*m,u*m),p.needsUpdate=!0}c.vertexStart=t}t+=c.reservedVertexCount,c.start=s.index?c.indexStart:c.vertexStart}}return this._nextIndexStart=e,this._nextVertexStart=t,this._visibilityChanged=!0,this}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let i=this.geometry,n=this._geometryInfo[t];if(n.boundingBox===null){let s=new di,a=i.index,o=i.attributes.position;for(let l=n.start,c=n.start+n.count;l<c;l++){let h=l;a&&(h=a.getX(h)),s.expandByPoint(Sd.fromBufferAttribute(o,h))}n.boundingBox=s}return e.copy(n.boundingBox),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let i=this.geometry,n=this._geometryInfo[t];if(n.boundingSphere===null){let s=new oi;this.getBoundingBoxAt(t,Mh),Mh.getCenter(s.center);let a=i.index,o=i.attributes.position,l=0;for(let c=n.start,h=n.start+n.count;c<h;c++){let u=c;a&&(u=a.getX(u)),Sd.fromBufferAttribute(o,u),l=Math.max(l,s.center.distanceToSquared(Sd))}s.radius=Math.sqrt(l),n.boundingSphere=s}return e.copy(n.boundingSphere),e}setMatrixAt(t,e){this.validateInstanceId(t);let i=this._matricesTexture,n=this._matricesTexture.image.data;return e.toArray(n,t*16),i.needsUpdate=!0,this}getMatrixAt(t,e){return this.validateInstanceId(t),e.fromArray(this._matricesTexture.image.data,t*16)}setColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null&&this._initColorsTexture(),e.toArray(this._colorsTexture.image.data,t*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null?e.isVector4?e.set(1,1,1,1):e.setRGB(1,1,1):e.fromArray(this._colorsTexture.image.data,t*4)}setVisibleAt(t,e){return this.validateInstanceId(t),this._instanceInfo[t].visible===e?this:(this._instanceInfo[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){return this.validateInstanceId(t),this._instanceInfo[t].visible}setGeometryIdAt(t,e){return this.validateInstanceId(t),this.validateGeometryId(e),this._instanceInfo[t].geometryIndex=e,this._visibilityChanged=!0,this}getGeometryIdAt(t){return this.validateInstanceId(t),this._instanceInfo[t].geometryIndex}getGeometryRangeAt(t,e={}){this.validateGeometryId(t);let i=this._geometryInfo[t];return e.vertexStart=i.vertexStart,e.vertexCount=i.vertexCount,e.reservedVertexCount=i.reservedVertexCount,e.indexStart=i.indexStart,e.indexCount=i.indexCount,e.reservedIndexCount=i.reservedIndexCount,e.start=i.start,e.count=i.count,e}setInstanceCount(t){let e=this._availableInstanceIds,i=this._instanceInfo;for(e.sort(g_);e[e.length-1]===i.length-1;)i.pop(),e.pop();if(t<i.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${t} are being used. Cannot shrink instance count.`);let n=new Int32Array(t),s=new Int32Array(t);Gn(this._multiDrawCounts,n),Gn(this._multiDrawStarts,s),this._multiDrawCounts=n,this._multiDrawStarts=s;let a=new Int32Array(t),o=new Int32Array(t),l=new Int32Array(t);Gn(this._mergedDrawCounts,a),Gn(this._mergedDrawStarts,o),Gn(this._mergedDrawInstanceCounts,l),this._mergedDrawCounts=a,this._mergedDrawStarts=o,this._mergedDrawInstanceCounts=l,this._maxInstanceCount=t;let c=this._indirectTexture,h=this._matricesTexture,u=this._colorsTexture;c.dispose(),this._indirectTexture=this._createIndirectTexture(),Gn(c.image.data,this._indirectTexture.image.data),this._disposeIndirectTextures(),h.dispose(),this._initMatricesTexture(),Gn(h.image.data,this._matricesTexture.image.data),u&&(u.dispose(),this._initColorsTexture(),Gn(u.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(t,e){let i=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...i.map(o=>o.vertexStart+o.reservedVertexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${t}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...i.map(l=>l.indexStart+l.reservedIndexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${e}. Cannot shrink further.`);let s=this.geometry;s.dispose(),this._maxVertexCount=t,this._maxIndexCount=e,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new Yt,this._initializeGeometry(s));let a=this.geometry;s.index&&Gn(s.index.array,a.index.array);for(let o in s.attributes)Gn(s.attributes[o].array,a.attributes[o].array);this._visibilityChanged=!0}raycast(t,e){let i=this._instanceInfo,n=this._geometryInfo,s=this.matrixWorld,a=this.geometry;if(this.boundingSphere===null&&this.computeBoundingSphere(),Hn.copy(this.boundingSphere),Hn.applyMatrix4(s),t.ray.intersectsSphere(Hn)!==!1){Ci.material=this.material,Ci.geometry.index=a.index,Ci.geometry.attributes=a.attributes,Ci.geometry.boundingBox===null&&(Ci.geometry.boundingBox=new di),Ci.geometry.boundingSphere===null&&(Ci.geometry.boundingSphere=new oi);for(let o=0,l=i.length;o<l;o++){if(!i[o].visible||!i[o].active)continue;let c=i[o].geometryIndex,h=n[c];Ci.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(o,Ci.matrixWorld).premultiply(s),this.getBoundingBoxAt(c,Ci.geometry.boundingBox),this.getBoundingSphereAt(c,Ci.geometry.boundingSphere),Ci.raycast(t,bh);for(let u=0,f=bh.length;u<f;u++){let d=bh[u];d.object=this,d.batchId=o,e.push(d)}bh.length=0}Ci.material=null,Ci.geometry.index=null,Ci.geometry.attributes={},Ci.geometry.setDrawRange(0,1/0)}}copy(t,e){return super.copy(t,e),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this.customSort=t.customSort,this._geometryInfo=t._geometryInfo.map(i=>({...i,boundingBox:i.boundingBox!==null?i.boundingBox.clone():null,boundingSphere:i.boundingSphere!==null?i.boundingSphere.clone():null})),this._instanceInfo=t._instanceInfo.map(i=>({...i})),this._availableInstanceIds=t._availableInstanceIds.slice(),this._availableGeometryIds=t._availableGeometryIds.slice(),this._nextIndexStart=t._nextIndexStart,this._nextVertexStart=t._nextVertexStart,this._geometryCount=t._geometryCount,this._visibilityChanged=!0,this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._multiDrawBytesPerElement=t._multiDrawBytesPerElement,this._mergedDrawCounts=t._mergedDrawCounts.slice(),this._mergedDrawStarts=t._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=t._mergedDrawInstanceCounts.slice(),this._multiDrawCount=t._multiDrawCount,this._mergedDrawCount=t._mergedDrawCount,this._indirectTexture=t._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),t._colorsTexture!==null?(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()):this._colorsTexture=null,this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null),this._disposeIndirectTextures()}_disposeIndirectTextures(){for(let t of this._indirectTextures)t!==void 0&&t.dispose();this._indirectTextures=[]}_updateDrawParameters(t,e,i,n="multiDraw",s=this._indirectTexture){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=e.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,l=1;i.wireframe&&(l=2,o=e.attributes.position.count>65535?4:2);let c=this._instanceInfo,h=this._multiDrawStarts,u=this._multiDrawCounts,f=this._mergedDrawStarts,d=this._mergedDrawCounts,p=this._mergedDrawInstanceCounts,g=this._geometryInfo,m=this.perObjectFrustumCulled,v=s.image.data,_=t.isArrayCamera?S_:y_;m&&(t.isArrayCamera?_.setFromArrayCamera(t):(ki.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse).multiply(this.matrixWorld),_.setFromProjectionMatrix(ki,t.coordinateSystem,t.reversedDepth)));let S=0,y=0;if(this.sortObjects){ki.copy(this.matrixWorld).invert(),p0.setFromMatrixPosition(t.matrixWorld).applyMatrix4(ki),m0.set(0,0,-1).transformDirection(t.matrixWorld).transformDirection(ki);for(let x=0,w=c.length;x<w;x++)if(c[x].visible&&c[x].active){let P=c[x].geometryIndex;this.getMatrixAt(x,ki),this.getBoundingSphereAt(P,Hn).applyMatrix4(ki);let A=!1;if(m&&(A=!_.intersectsSphere(Hn)),!A){let C=g[P],N=M_.subVectors(Hn.center,p0).dot(m0);Md.push(C.start,C.count,N,x)}}let b=Md.list,M=this.customSort;M===null?b.sort(i.transparent?x_:v_):M.call(this,b,t);for(let x=0,w=b.length;x<w;x++){let P=b[x],A=P.start*o*l,C=P.count*l;n==="merged"?y>0&&f[y-1]===A&&d[y-1]===C?p[y-1]++:(f[y]=A,d[y]=C,p[y]=1,y++):(h[S]=A,u[S]=C),v[S]=P.index,S++}Md.reset()}else for(let b=0,M=c.length;b<M;b++)if(c[b].visible&&c[b].active){let x=c[b].geometryIndex,w=!1;if(m&&(this.getMatrixAt(b,ki),this.getBoundingSphereAt(x,Hn).applyMatrix4(ki),w=!_.intersectsSphere(Hn)),!w){let P=g[x],A=P.start*o*l,C=P.count*l;n==="merged"?y>0&&f[y-1]===A&&d[y-1]===C?p[y-1]++:(f[y]=A,d[y]=C,p[y]=1,y++):(h[S]=A,u[S]=C),v[S]=b,S++}}s.needsUpdate=!0,this._multiDrawCount=S,this._mergedDrawCount=y,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeRender(t,e,i,n,s){t.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(i,n,s)}onBeforeShadow(t,e,i,n,s,a){t.isWebGPURenderer!==!0&&this._updateDrawParameters(n,s,a)}},_i=class extends ci{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new lt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},tu=new I,eu=new I,g0=new Jt,Eo=new hs,wh=new oi,bd=new I,v0=new I,An=class extends we{constructor(t=new Yt,e=new _i){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[0];for(let n=1,s=e.count;n<s;n++)tu.fromBufferAttribute(e,n-1),eu.fromBufferAttribute(e,n),i[n]=i[n-1],i[n]+=tu.distanceTo(eu);t.setAttribute("lineDistance",new wt(i,1))}else St("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,s=t.params.Line.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),wh.copy(i.boundingSphere),wh.applyMatrix4(n),wh.radius+=s,t.ray.intersectsSphere(wh)===!1)return;g0.copy(n).invert(),Eo.copy(t.ray).applyMatrix4(g0);let o=s/n.getMaxScaleOnAxis(),l=o*o,c=this.isLineSegments?2:1,h=i.index,f=i.attributes.position;if(h!==null){let d=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let g=d,m=p-1;g<m;g+=c){let v=h.getX(g),_=h.getX(g+1),S=Th(this,t,Eo,l,v,_,g);S&&e.push(S)}if(this.isLineLoop){let g=h.getX(p-1),m=h.getX(d),v=Th(this,t,Eo,l,g,m,p-1);v&&e.push(v)}}else{let d=Math.max(0,a.start),p=Math.min(f.count,a.start+a.count);for(let g=d,m=p-1;g<m;g+=c){let v=Th(this,t,Eo,l,g,g+1,g);v&&e.push(v)}if(this.isLineLoop){let g=Th(this,t,Eo,l,p-1,d,p-1);g&&e.push(g)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=n.length;s<a;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function Th(r,t,e,i,n,s,a){let o=r.geometry.attributes.position;if(tu.fromBufferAttribute(o,n),eu.fromBufferAttribute(o,s),e.distanceSqToSegment(tu,eu,bd,v0)>i)return;bd.applyMatrix4(r.matrixWorld);let c=t.ray.origin.distanceTo(bd);if(!(c<t.near||c>t.far))return{distance:c,point:v0.clone().applyMatrix4(r.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:r}}var x0=new I,_0=new I,ji=class extends An{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,i=[];for(let n=0,s=e.count;n<s;n+=2)x0.fromBufferAttribute(e,n),_0.fromBufferAttribute(e,n+1),i[n]=n===0?0:i[n-1],i[n+1]=i[n]+x0.distanceTo(_0);t.setAttribute("lineDistance",new wt(i,1))}else St("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Ko=class extends An{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},Aa=class extends ci{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new lt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},y0=new Jt,Fd=new hs,Eh=new oi,Ah=new I,xr=class extends we{constructor(t=new Yt,e=new Aa){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let i=this.geometry,n=this.matrixWorld,s=t.params.Points.threshold,a=i.drawRange;if(i.boundingSphere===null&&i.computeBoundingSphere(),Eh.copy(i.boundingSphere),Eh.applyMatrix4(n),Eh.radius+=s,t.ray.intersectsSphere(Eh)===!1)return;y0.copy(n).invert(),Fd.copy(t.ray).applyMatrix4(y0);let o=s/n.getMaxScaleOnAxis(),l=o*o,c=i.index,u=i.attributes.position;if(c!==null){let f=Math.max(0,a.start),d=Math.min(c.count,a.start+a.count);for(let p=f,g=d;p<g;p++){let m=c.getX(p);Ah.fromBufferAttribute(u,m),S0(Ah,m,l,n,t,e,this)}}else{let f=Math.max(0,a.start),d=Math.min(u.count,a.start+a.count);for(let p=f,g=d;p<g;p++)Ah.fromBufferAttribute(u,p),S0(Ah,p,l,n,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,i=Object.keys(e);if(i.length>0){let n=e[i[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let s=0,a=n.length;s<a;s++){let o=n[s].name||String(s);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=s}}}}};function S0(r,t,e,i,n,s,a){let o=Fd.distanceSqToPoint(r);if(o<e){let l=new I;Fd.closestPointToPoint(r,l),l.applyMatrix4(i);let c=n.ray.origin.distanceTo(l);if(c<n.near||c>n.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var $o=class extends Qe{constructor(t,e,i,n,s=Me,a=Me,o,l,c){super(t,e,i,n,s,a,o,l,c),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;let h=this;function u(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(u))}clone(){return new this.constructor(this.image).copy(this)}update(){let t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}},iu=class extends $o{constructor(t,e,i,n,s,a,o,l){super({},t,e,i,n,s,a,o,l),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(t){this.image=t,this.needsUpdate=!0}},nu=class extends Qe{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=He,this.minFilter=He,this.generateMipmaps=!1,this.needsUpdate=!0}copy(t){return super.copy(t),this.source=new Ji(Object.assign({},t.image)),this}},_r=class extends Qe{constructor(t=[],e,i,n,s,a,o,l,c,h,u,f){super(null,a,o,l,c,h,n,s,u,f),this.isCompressedTexture=!0,this.image={width:e,height:i},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}},su=class extends _r{constructor(t,e,i,n,s,a){super(t,e,i,s,a),this.isCompressedArrayTexture=!0,this.image.depth=n,this.wrapR=Fi,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},ru=class extends _r{constructor(t,e,i){super(void 0,t[0].width,t[0].height,e,i,dn),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=t}},zs=class extends Qe{constructor(t=[],e=dn,i,n,s,a,o,l,c,h){super(t,e,i,n,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},au=class extends Qe{constructor(t,e,i,n,s,a,o,l,c){super(t,e,i,n,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},ou=class extends Qe{constructor(t,e,i,n,s,a,o,l,c){super(t,e,i,n,s,a,o,l,c),this.isHTMLTexture=!0,this.generateMipmaps=!1,this.needsUpdate=!0;let h=t?t.parentNode:null;h!==null&&"requestPaint"in h&&(h.onpaint=()=>{this.needsUpdate=!0},h.requestPaint())}dispose(){let t=this.image?this.image.parentNode:null;t!==null&&"onpaint"in t&&(t.onpaint=null),super.dispose()}},qn=class extends Qe{constructor(t,e,i=en,n,s,a,o=He,l=He,c,h=En,u=1){if(h!==En&&h!==Nn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:t,height:e,depth:u};super(f,n,s,a,o,l,h,i,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ji(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},Ra=class extends qn{constructor(t,e=en,i=dn,n,s,a=He,o=He,l,c=En){let h={width:t,height:t,depth:1},u=[h,h,h,h,h,h];super(t,t,e,i,n,s,a,o,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},Ca=class extends Qe{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Bs=class r extends Yt{constructor(t=1,e=1,i=1,n=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:i,widthSegments:n,heightSegments:s,depthSegments:a};let o=this;n=Math.floor(n),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,i,e,t,a,s,0),p("z","y","x",1,-1,i,e,-t,a,s,1),p("x","z","y",1,1,t,i,e,n,a,2),p("x","z","y",1,-1,t,i,-e,n,a,3),p("x","y","z",1,-1,t,e,i,n,s,4),p("x","y","z",-1,-1,t,e,-i,n,s,5),this.setIndex(l),this.setAttribute("position",new wt(c,3)),this.setAttribute("normal",new wt(h,3)),this.setAttribute("uv",new wt(u,2));function p(g,m,v,_,S,y,b,M,x,w,P){let A=y/x,C=b/w,N=y/2,U=b/2,O=M/2,G=x+1,q=w+1,k=0,Q=0,V=new I;for(let tt=0;tt<q;tt++){let ut=tt*C-U;for(let Et=0;Et<G;Et++){let Kt=Et*A-N;V[g]=Kt*_,V[m]=ut*S,V[v]=O,c.push(V.x,V.y,V.z),V[g]=0,V[m]=0,V[v]=M>0?1:-1,h.push(V.x,V.y,V.z),u.push(Et/x),u.push(1-tt/w),k+=1}}for(let tt=0;tt<w;tt++)for(let ut=0;ut<x;ut++){let Et=f+ut+G*tt,Kt=f+ut+G*(tt+1),Y=f+(ut+1)+G*(tt+1),ft=f+(ut+1)+G*tt;l.push(Et,Kt,ft),l.push(Kt,Y,ft),Q+=6}o.addGroup(d,Q,P),d+=Q,f+=k}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Jo=class r extends Yt{constructor(t=1,e=1,i=4,n=8,s=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:i,radialSegments:n,heightSegments:s},e=Math.max(0,e),i=Math.max(1,Math.floor(i)),n=Math.max(3,Math.floor(n)),s=Math.max(1,Math.floor(s));let a=[],o=[],l=[],c=[],h=e/2,u=Math.PI/2*t,f=e,d=2*u+f,p=i*2+s,g=n+1,m=new I,v=new I;for(let _=0;_<=p;_++){let S=0,y=0,b=0,M=0;if(_<=i){let P=_/i,A=P*Math.PI/2;y=-h-t*Math.cos(A),b=t*Math.sin(A),M=-t*Math.cos(A),S=P*u}else if(_<=i+s){let P=(_-i)/s;y=-h+P*e,b=t,M=0,S=u+P*f}else{let P=(_-i-s)/i,A=P*Math.PI/2;y=h+t*Math.sin(A),b=t*Math.cos(A),M=t*Math.sin(A),S=u+f+P*u}let x=Math.max(0,Math.min(1,S/d)),w=0;_===0?w=-.5/n:_===p&&(w=.5/n);for(let P=0;P<=n;P++){let A=P/n,C=A*Math.PI*2,N=Math.sin(C),U=Math.cos(C);v.x=-b*U,v.y=y,v.z=b*N,o.push(v.x,v.y,v.z),m.set(-b*U,M,b*N),m.normalize(),l.push(m.x,m.y,m.z),c.push(A+w,x)}if(_>0){let P=(_-1)*g;for(let A=0;A<n;A++){let C=P+A,N=P+A+1,U=_*g+A,O=_*g+A+1;a.push(C,N,U),a.push(N,O,U)}}}this.setIndex(a),this.setAttribute("position",new wt(o,3)),this.setAttribute("normal",new wt(l,3)),this.setAttribute("uv",new wt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},jo=class r extends Yt{constructor(t=1,e=32,i=0,n=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:i,thetaLength:n},e=Math.max(3,e);let s=[],a=[],o=[],l=[],c=new I,h=new J;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=i+u/e*n;c.x=t*Math.cos(d),c.y=t*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[f]/t+1)/2,h.y=(a[f+1]/t+1)/2,l.push(h.x,h.y)}for(let u=1;u<=e;u++)s.push(u,u+1,0);this.setIndex(s),this.setAttribute("position",new wt(a,3)),this.setAttribute("normal",new wt(o,3)),this.setAttribute("uv",new wt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.segments,t.thetaStart,t.thetaLength)}},Rn=class r extends Yt{constructor(t=1,e=1,i=1,n=32,s=1,a=!1,o=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:i,radialSegments:n,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;n=Math.floor(n),s=Math.floor(s);let h=[],u=[],f=[],d=[],p=0,g=[],m=i/2,v=0;_(),a===!1&&(t>0&&S(!0),e>0&&S(!1)),this.setIndex(h),this.setAttribute("position",new wt(u,3)),this.setAttribute("normal",new wt(f,3)),this.setAttribute("uv",new wt(d,2));function _(){let y=new I,b=new I,M=0,x=(e-t)/i;for(let w=0;w<=s;w++){let P=[],A=w/s,C=A*(e-t)+t;for(let N=0;N<=n;N++){let U=N/n,O=U*l+o,G=Math.sin(O),q=Math.cos(O);b.x=C*G,b.y=-A*i+m,b.z=C*q,u.push(b.x,b.y,b.z),y.set(G,x,q).normalize(),f.push(y.x,y.y,y.z),d.push(U,1-A),P.push(p++)}g.push(P)}for(let w=0;w<n;w++)for(let P=0;P<s;P++){let A=g[P][w],C=g[P+1][w],N=g[P+1][w+1],U=g[P][w+1];(t>0||P!==0)&&(h.push(A,C,U),M+=3),(e>0||P!==s-1)&&(h.push(C,N,U),M+=3)}c.addGroup(v,M,0),v+=M}function S(y){let b=p,M=new J,x=new I,w=0,P=y===!0?t:e,A=y===!0?1:-1;for(let N=1;N<=n;N++)u.push(0,m*A,0),f.push(0,A,0),d.push(.5,.5),p++;let C=p;for(let N=0;N<=n;N++){let O=N/n*l+o,G=Math.cos(O),q=Math.sin(O);x.x=P*q,x.y=m*A,x.z=P*G,u.push(x.x,x.y,x.z),f.push(0,A,0),M.x=G*.5+.5,M.y=q*.5*A+.5,d.push(M.x,M.y),p++}for(let N=0;N<n;N++){let U=b+N,O=C+N;y===!0?h.push(O,O+1,U):h.push(O+1,O,U),w+=3}c.addGroup(v,w,y===!0?1:2),v+=w}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ia=class r extends Rn{constructor(t=1,e=1,i=32,n=1,s=!1,a=0,o=Math.PI*2){super(0,t,e,i,n,s,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:i,heightSegments:n,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(t){return new r(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},fs=class r extends Yt{constructor(t=[],e=[],i=1,n=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:i,detail:n};let s=[],a=[];o(n),c(i),h(),this.setAttribute("position",new wt(s,3)),this.setAttribute("normal",new wt(s.slice(),3)),this.setAttribute("uv",new wt(a,2)),n===0?this.computeVertexNormals():this.normalizeNormals();function o(_){let S=new I,y=new I,b=new I;for(let M=0;M<e.length;M+=3)d(e[M+0],S),d(e[M+1],y),d(e[M+2],b),l(S,y,b,_)}function l(_,S,y,b){let M=b+1,x=[];for(let w=0;w<=M;w++){x[w]=[];let P=_.clone().lerp(y,w/M),A=S.clone().lerp(y,w/M),C=M-w;for(let N=0;N<=C;N++)N===0&&w===M?x[w][N]=P:x[w][N]=P.clone().lerp(A,N/C)}for(let w=0;w<M;w++)for(let P=0;P<2*(M-w)-1;P++){let A=Math.floor(P/2);P%2===0?(f(x[w][A+1]),f(x[w+1][A]),f(x[w][A])):(f(x[w][A+1]),f(x[w+1][A+1]),f(x[w+1][A]))}}function c(_){let S=new I;for(let y=0;y<s.length;y+=3)S.x=s[y+0],S.y=s[y+1],S.z=s[y+2],S.normalize().multiplyScalar(_),s[y+0]=S.x,s[y+1]=S.y,s[y+2]=S.z}function h(){let _=new I;for(let S=0;S<s.length;S+=3){_.x=s[S+0],_.y=s[S+1],_.z=s[S+2];let y=m(_)/2/Math.PI+.5,b=v(_)/Math.PI+.5;a.push(y,1-b)}p(),u()}function u(){for(let _=0;_<a.length;_+=6){let S=a[_+0],y=a[_+2],b=a[_+4],M=Math.max(S,y,b),x=Math.min(S,y,b);M>.9&&x<.1&&(S<.2&&(a[_+0]+=1),y<.2&&(a[_+2]+=1),b<.2&&(a[_+4]+=1))}}function f(_){s.push(_.x,_.y,_.z)}function d(_,S){let y=_*3;S.x=t[y+0],S.y=t[y+1],S.z=t[y+2]}function p(){let _=new I,S=new I,y=new I,b=new I,M=new J,x=new J,w=new J;for(let P=0,A=0;P<s.length;P+=9,A+=6){_.set(s[P+0],s[P+1],s[P+2]),S.set(s[P+3],s[P+4],s[P+5]),y.set(s[P+6],s[P+7],s[P+8]),M.set(a[A+0],a[A+1]),x.set(a[A+2],a[A+3]),w.set(a[A+4],a[A+5]),b.copy(_).add(S).add(y).divideScalar(3);let C=m(b);g(M,A+0,_,C),g(x,A+2,S,C),g(w,A+4,y,C)}}function g(_,S,y,b){b<0&&_.x===1&&(a[S]=_.x-1),y.x===0&&y.z===0&&(a[S]=b/2/Math.PI+.5)}function m(_){return Math.atan2(_.z,-_.x)}function v(_){return Math.atan2(-_.y,Math.sqrt(_.x*_.x+_.z*_.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.vertices,t.indices,t.radius,t.detail)}},Qo=class r extends fs{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=1/i,s=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-n,-i,0,-n,i,0,n,-i,0,n,i,-n,-i,0,-n,i,0,n,-i,0,n,i,0,-i,0,-n,i,0,-n,-i,0,n,i,0,n],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(s,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},Rh=new I,Ch=new I,wd=new I,Ih=new Fs,tl=class extends Yt{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let n=Math.pow(10,4),s=Math.cos(hr*e),a=t.getIndex(),o=t.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],u=new Array(3),f=new Map,d=[];for(let p=0;p<l;p+=3){a?(c[0]=a.getX(p),c[1]=a.getX(p+1),c[2]=a.getX(p+2)):(c[0]=p,c[1]=p+1,c[2]=p+2);let{a:g,b:m,c:v}=Ih;if(g.fromBufferAttribute(o,c[0]),m.fromBufferAttribute(o,c[1]),v.fromBufferAttribute(o,c[2]),Ih.getNormal(wd),u[0]=`${Math.round(g.x*n)},${Math.round(g.y*n)},${Math.round(g.z*n)}`,u[1]=`${Math.round(m.x*n)},${Math.round(m.y*n)},${Math.round(m.z*n)}`,u[2]=`${Math.round(v.x*n)},${Math.round(v.y*n)},${Math.round(v.z*n)}`,!(u[0]===u[1]||u[1]===u[2]||u[2]===u[0]))for(let _=0;_<3;_++){let S=(_+1)%3,y=u[_],b=u[S],M=Ih[h[_]],x=Ih[h[S]],w=`${y}_${b}`,P=`${b}_${y}`,A=f.get(P);A?(wd.dot(A.normal)<=s&&(d.push(M.x,M.y,M.z),d.push(x.x,x.y,x.z)),f.set(P,null)):f.has(w)||f.set(w,{index0:c[_],index1:c[S],normal:wd.clone()})}}for(let p of f.values())if(p){let{index0:g,index1:m}=p;Rh.fromBufferAttribute(o,g),Ch.fromBufferAttribute(o,m),d.push(Rh.x,Rh.y,Rh.z),d.push(Ch.x,Ch.y,Ch.z)}this.setAttribute("position",new wt(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},Wi=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){St("Curve: .getPoint() not implemented.")}getPointAt(t,e){let i=this.getUtoTmapping(t);return this.getPoint(i,e)}getPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return e}getSpacedPoints(t=5){let e=[];for(let i=0;i<=t;i++)e.push(this.getPointAt(i/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],i,n=this.getPoint(0),s=0;e.push(0);for(let a=1;a<=t;a++)i=this.getPoint(a/t),s+=i.distanceTo(n),e.push(s),n=i;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let i=this.getLengths(),n=0,s=i.length,a;e?a=e:a=t*i[s-1];let o=0,l=s-1,c;for(;o<=l;)if(n=Math.floor(o+(l-o)/2),c=i[n]-a,c<0)o=n+1;else if(c>0)l=n-1;else{l=n;break}if(n=l,i[n]===a)return n/(s-1);let h=i[n],f=i[n+1]-h,d=(a-h)/f;return(n+d)/(s-1)}getTangent(t,e){let n=t-1e-4,s=t+1e-4;n<0&&(n=0),s>1&&(s=1);let a=this.getPoint(n),o=this.getPoint(s),l=e||(a.isVector2?new J:new I);return l.copy(o).sub(a).normalize(),l}getTangentAt(t,e){let i=this.getUtoTmapping(t);return this.getTangent(i,e)}computeFrenetFrames(t,e=!1){let i=new I,n=[],s=[],a=[],o=new I,l=new Jt;for(let d=0;d<=t;d++){let p=d/t;n[d]=this.getTangentAt(p,new I)}s[0]=new I,a[0]=new I;let c=Number.MAX_VALUE,h=Math.abs(n[0].x),u=Math.abs(n[0].y),f=Math.abs(n[0].z);h<=c&&(c=h,i.set(1,0,0)),u<=c&&(c=u,i.set(0,1,0)),f<=c&&i.set(0,0,1),o.crossVectors(n[0],i).normalize(),s[0].crossVectors(n[0],o),a[0].crossVectors(n[0],s[0]);for(let d=1;d<=t;d++){if(s[d]=s[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(n[d-1],n[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(Qt(n[d-1].dot(n[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(o,p))}a[d].crossVectors(n[d],s[d])}if(e===!0){let d=Math.acos(Qt(s[0].dot(s[t]),-1,1));d/=t,n[0].dot(o.crossVectors(s[0],s[t]))>0&&(d=-d);for(let p=1;p<=t;p++)s[p].applyMatrix4(l.makeRotationAxis(n[p],d*p)),a[p].crossVectors(n[p],s[p])}return{tangents:n,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},yr=class extends Wi{constructor(t=0,e=0,i=1,n=1,s=0,a=Math.PI*2,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=i,this.yRadius=n,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(t,e=new J){let i=e,n=Math.PI*2,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=n;for(;s>n;)s-=n;s<Number.EPSILON&&(a?s=0:s=n),this.aClockwise===!0&&!a&&(s===n?s=-n:s=s-n);let o=this.aStartAngle+t*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return i.set(l,c)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},el=class extends yr{constructor(t,e,i,n,s,a){super(t,e,i,i,n,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Ip(){let r=0,t=0,e=0,i=0;function n(s,a,o,l){r=s,t=o,e=-3*s+3*a-2*o-l,i=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){n(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,u){let f=(a-s)/c-(o-s)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+u)+(l-o)/u;f*=h,d*=h,n(a,o,f,d)},calc:function(s){let a=s*s,o=a*s;return r+t*s+e*a+i*o}}}var M0=new I,b0=new I,Td=new Ip,Ed=new Ip,Ad=new Ip,il=class extends Wi{constructor(t=[],e=!1,i="centripetal",n=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=i,this.tension=n}getPoint(t,e=new I){let i=e,n=this.points,s=n.length,a=(s-(this.closed?0:1))*t,o=Math.floor(a),l=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/s)+1)*s:l===0&&o===s-1&&(o=s-2,l=1);let c,h;this.closed||o>0?c=n[(o-1)%s]:(b0.subVectors(n[0],n[1]).add(n[0]),c=b0);let u=n[o%s],f=n[(o+1)%s];if(this.closed||o+2<s?h=n[(o+2)%s]:(M0.subVectors(n[s-1],n[s-2]).add(n[s-1]),h=M0),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),g=Math.pow(u.distanceToSquared(f),d),m=Math.pow(f.distanceToSquared(h),d);g<1e-4&&(g=1),p<1e-4&&(p=g),m<1e-4&&(m=g),Td.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,g,m),Ed.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,g,m),Ad.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,g,m)}else this.curveType==="catmullrom"&&(Td.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),Ed.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),Ad.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return i.set(Td.calc(l),Ed.calc(l),Ad.calc(l)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new I().fromArray(n))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function w0(r,t,e,i,n){let s=(i-t)*.5,a=(n-e)*.5,o=r*r,l=r*o;return(2*e-2*i+s+a)*l+(-3*e+3*i-2*s-a)*o+s*r+e}function w_(r,t){let e=1-r;return e*e*t}function T_(r,t){return 2*(1-r)*r*t}function E_(r,t){return r*r*t}function Po(r,t,e,i){return w_(r,t)+T_(r,e)+E_(r,i)}function A_(r,t){let e=1-r;return e*e*e*t}function R_(r,t){let e=1-r;return 3*e*e*r*t}function C_(r,t){return 3*(1-r)*r*r*t}function I_(r,t){return r*r*r*t}function Lo(r,t,e,i,n){return A_(r,t)+R_(r,e)+C_(r,i)+I_(r,n)}var Pa=class extends Wi{constructor(t=new J,e=new J,i=new J,n=new J){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new J){let i=e,n=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Lo(t,n.x,s.x,a.x,o.x),Lo(t,n.y,s.y,a.y,o.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},nl=class extends Wi{constructor(t=new I,e=new I,i=new I,n=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=i,this.v3=n}getPoint(t,e=new I){let i=e,n=this.v0,s=this.v1,a=this.v2,o=this.v3;return i.set(Lo(t,n.x,s.x,a.x,o.x),Lo(t,n.y,s.y,a.y,o.y),Lo(t,n.z,s.z,a.z,o.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},La=class extends Wi{constructor(t=new J,e=new J){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new J){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new J){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},sl=class extends Wi{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){let i=e;return t===1?i.copy(this.v2):(i.copy(this.v2).sub(this.v1),i.multiplyScalar(t).add(this.v1)),i}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Da=class extends Wi{constructor(t=new J,e=new J,i=new J){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new J){let i=e,n=this.v0,s=this.v1,a=this.v2;return i.set(Po(t,n.x,s.x,a.x),Po(t,n.y,s.y,a.y)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Na=class extends Wi{constructor(t=new I,e=new I,i=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=i}getPoint(t,e=new I){let i=e,n=this.v0,s=this.v1,a=this.v2;return i.set(Po(t,n.x,s.x,a.x),Po(t,n.y,s.y,a.y),Po(t,n.z,s.z,a.z)),i}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ua=class extends Wi{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new J){let i=e,n=this.points,s=(n.length-1)*t,a=Math.floor(s),o=s-a,l=n[a===0?a:a-1],c=n[a],h=n[a>n.length-2?n.length-1:a+1],u=n[a>n.length-3?n.length-1:a+2];return i.set(w0(o,l.x,c.x,h.x,u.x),w0(o,l.y,c.y,h.y,u.y)),i}copy(t){super.copy(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,i=this.points.length;e<i;e++){let n=this.points[e];t.points.push(n.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,i=t.points.length;e<i;e++){let n=t.points[e];this.points.push(new J().fromArray(n))}return this}},lu=Object.freeze({__proto__:null,ArcCurve:el,CatmullRomCurve3:il,CubicBezierCurve:Pa,CubicBezierCurve3:nl,EllipseCurve:yr,LineCurve:La,LineCurve3:sl,QuadraticBezierCurve:Da,QuadraticBezierCurve3:Na,SplineCurve:Ua}),rl=class extends Wi{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let i=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new lu[i](e,t))}return this}getPoint(t,e){let i=t*this.getLength(),n=this.getCurveLengths(),s=0;for(;s<n.length;){if(n[s]>=i){let a=n[s]-i,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,e)}s++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let i=0,n=this.curves.length;i<n;i++)e+=this.curves[i].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let i=0;i<=t;i++)e.push(this.getPoint(i/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],i;for(let n=0,s=this.curves;n<s.length;n++){let a=s[n],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];i&&i.equals(h)||(e.push(h),i=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(n.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,i=this.curves.length;e<i;e++){let n=this.curves[e];t.curves.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,i=t.curves.length;e<i;e++){let n=t.curves[e];this.curves.push(new lu[n.type]().fromJSON(n))}return this.cacheLengths=null,this}},ks=class extends rl{constructor(t){super(),this.type="Path",this.currentPoint=new J,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,i=t.length;e<i;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let i=new La(this.currentPoint.clone(),new J(t,e));return this.curves.push(i),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,i,n){let s=new Da(this.currentPoint.clone(),new J(t,e),new J(i,n));return this.curves.push(s),this.currentPoint.set(i,n),this}bezierCurveTo(t,e,i,n,s,a){let o=new Pa(this.currentPoint.clone(),new J(t,e),new J(i,n),new J(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),i=new Ua(e);return this.curves.push(i),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,i,n,s,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(t+o,e+l,i,n,s,a),this}absarc(t,e,i,n,s,a){return this.absellipse(t,e,i,i,n,s,a),this}ellipse(t,e,i,n,s,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+c,e+h,i,n,s,a,o,l),this}absellipse(t,e,i,n,s,a,o,l){let c=new yr(t,e,i,n,s,a,o,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Hs=class extends ks{constructor(t){super(t),this.uuid=pn(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let i=0,n=this.holes.length;i<n;i++)e[i]=this.holes[i].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(n.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,i=this.holes.length;e<i;e++){let n=this.holes[e];t.holes.push(n.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,i=t.holes.length;e<i;e++){let n=t.holes[e];this.holes.push(new ks().fromJSON(n))}return this}};function P_(r,t,e=2){let i=t&&t.length,n=i?t[0]*e:r.length,s=nv(r,0,n,e,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,c;if(i&&(s=F_(r,t,s,e)),r.length>80*e){o=r[0],l=r[1];let h=o,u=l;for(let f=e;f<n;f+=e){let d=r[f],p=r[f+1];d<o&&(o=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-o,u-l),c=c!==0?32767/c:0}return al(s,a,e,o,l,c,0),a}function nv(r,t,e,i,n){let s;if(n===Y_(r,t,e,i)>0)for(let a=t;a<e;a+=i)s=T0(a/i|0,r[a],r[a+1],s);else for(let a=e-i;a>=t;a-=i)s=T0(a/i|0,r[a],r[a+1],s);return s&&Fa(s,s.next)&&(ll(s),s=s.next),s}function Sr(r,t){if(!r)return r;t||(t=r);let e=r,i;do if(i=!1,!e.steiner&&(Fa(e,e.next)||Ye(e.prev,e,e.next)===0)){if(ll(e),e=t=e.prev,e===e.next)break;i=!0}else e=e.next;while(i||e!==t);return t}function al(r,t,e,i,n,s,a){if(!r)return;!a&&s&&H_(r,i,n,s);let o=r;for(;r.prev!==r.next;){let l=r.prev,c=r.next;if(s?D_(r,i,n,s):L_(r)){t.push(l.i,r.i,c.i),ll(r),r=c.next,o=c.next;continue}if(r=c,r===o){a?a===1?(r=N_(Sr(r),t),al(r,t,e,i,n,s,2)):a===2&&U_(r,t,e,i,n,s):al(Sr(r),t,e,i,n,s,1);break}}}function L_(r){let t=r.prev,e=r,i=r.next;if(Ye(t,e,i)>=0)return!1;let n=t.x,s=e.x,a=i.x,o=t.y,l=e.y,c=i.y,h=Math.min(n,s,a),u=Math.min(o,l,c),f=Math.max(n,s,a),d=Math.max(o,l,c),p=i.next;for(;p!==t;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&Ao(n,o,s,l,a,c,p.x,p.y)&&Ye(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function D_(r,t,e,i){let n=r.prev,s=r,a=r.next;if(Ye(n,s,a)>=0)return!1;let o=n.x,l=s.x,c=a.x,h=n.y,u=s.y,f=a.y,d=Math.min(o,l,c),p=Math.min(h,u,f),g=Math.max(o,l,c),m=Math.max(h,u,f),v=Od(d,p,t,e,i),_=Od(g,m,t,e,i),S=r.prevZ,y=r.nextZ;for(;S&&S.z>=v&&y&&y.z<=_;){if(S.x>=d&&S.x<=g&&S.y>=p&&S.y<=m&&S!==n&&S!==a&&Ao(o,h,l,u,c,f,S.x,S.y)&&Ye(S.prev,S,S.next)>=0||(S=S.prevZ,y.x>=d&&y.x<=g&&y.y>=p&&y.y<=m&&y!==n&&y!==a&&Ao(o,h,l,u,c,f,y.x,y.y)&&Ye(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;S&&S.z>=v;){if(S.x>=d&&S.x<=g&&S.y>=p&&S.y<=m&&S!==n&&S!==a&&Ao(o,h,l,u,c,f,S.x,S.y)&&Ye(S.prev,S,S.next)>=0)return!1;S=S.prevZ}for(;y&&y.z<=_;){if(y.x>=d&&y.x<=g&&y.y>=p&&y.y<=m&&y!==n&&y!==a&&Ao(o,h,l,u,c,f,y.x,y.y)&&Ye(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function N_(r,t){let e=r;do{let i=e.prev,n=e.next.next;!Fa(i,n)&&rv(i,e,e.next,n)&&ol(i,n)&&ol(n,i)&&(t.push(i.i,e.i,n.i),ll(e),ll(e.next),e=r=n),e=e.next}while(e!==r);return Sr(e)}function U_(r,t,e,i,n,s){let a=r;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&W_(a,o)){let l=av(a,o);a=Sr(a,a.next),l=Sr(l,l.next),al(a,t,e,i,n,s,0),al(l,t,e,i,n,s,0);return}o=o.next}a=a.next}while(a!==r)}function F_(r,t,e,i){let n=[];for(let s=0,a=t.length;s<a;s++){let o=t[s]*i,l=s<a-1?t[s+1]*i:r.length,c=nv(r,o,l,i,!1);c===c.next&&(c.steiner=!0),n.push(V_(c))}n.sort(O_);for(let s=0;s<n.length;s++)e=z_(n[s],e);return e}function O_(r,t){let e=r.x-t.x;if(e===0&&(e=r.y-t.y,e===0)){let i=(r.next.y-r.y)/(r.next.x-r.x),n=(t.next.y-t.y)/(t.next.x-t.x);e=i-n}return e}function z_(r,t){let e=B_(r,t);if(!e)return t;let i=av(e,r);return Sr(i,i.next),Sr(e,e.next)}function B_(r,t){let e=t,i=r.x,n=r.y,s=-1/0,a;if(Fa(r,e))return e;do{if(Fa(r,e.next))return e.next;if(n<=e.y&&n>=e.next.y&&e.next.y!==e.y){let u=e.x+(n-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(u<=i&&u>s&&(s=u,a=e.x<e.next.x?e:e.next,u===i))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,l=a.x,c=a.y,h=1/0;e=a;do{if(i>=e.x&&e.x>=l&&i!==e.x&&sv(n<c?i:s,n,l,c,n<c?s:i,n,e.x,e.y)){let u=Math.abs(n-e.y)/(i-e.x);ol(e,r)&&(u<h||u===h&&(e.x>a.x||e.x===a.x&&k_(a,e)))&&(a=e,h=u)}e=e.next}while(e!==o);return a}function k_(r,t){return Ye(r.prev,r,t.prev)<0&&Ye(t.next,r,r.next)<0}function H_(r,t,e,i){let n=r;do n.z===0&&(n.z=Od(n.x,n.y,t,e,i)),n.prevZ=n.prev,n.nextZ=n.next,n=n.next;while(n!==r);n.prevZ.nextZ=null,n.prevZ=null,G_(n)}function G_(r){let t,e=1;do{let i=r,n;r=null;let s=null;for(t=0;i;){t++;let a=i,o=0;for(let c=0;c<e&&(o++,a=a.nextZ,!!a);c++);let l=e;for(;o>0||l>0&&a;)o!==0&&(l===0||!a||i.z<=a.z)?(n=i,i=i.nextZ,o--):(n=a,a=a.nextZ,l--),s?s.nextZ=n:r=n,n.prevZ=s,s=n;i=a}s.nextZ=null,e*=2}while(t>1);return r}function Od(r,t,e,i,n){return r=(r-e)*n|0,t=(t-i)*n|0,r=(r|r<<8)&16711935,r=(r|r<<4)&252645135,r=(r|r<<2)&858993459,r=(r|r<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,r|t<<1}function V_(r){let t=r,e=r;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==r);return e}function sv(r,t,e,i,n,s,a,o){return(n-a)*(t-o)>=(r-a)*(s-o)&&(r-a)*(i-o)>=(e-a)*(t-o)&&(e-a)*(s-o)>=(n-a)*(i-o)}function Ao(r,t,e,i,n,s,a,o){return!(r===a&&t===o)&&sv(r,t,e,i,n,s,a,o)}function W_(r,t){return r.next.i!==t.i&&r.prev.i!==t.i&&!q_(r,t)&&(ol(r,t)&&ol(t,r)&&X_(r,t)&&(Ye(r.prev,r,t.prev)||Ye(r,t.prev,t))||Fa(r,t)&&Ye(r.prev,r,r.next)>0&&Ye(t.prev,t,t.next)>0)}function Ye(r,t,e){return(t.y-r.y)*(e.x-t.x)-(t.x-r.x)*(e.y-t.y)}function Fa(r,t){return r.x===t.x&&r.y===t.y}function rv(r,t,e,i){let n=Lh(Ye(r,t,e)),s=Lh(Ye(r,t,i)),a=Lh(Ye(e,i,r)),o=Lh(Ye(e,i,t));return!!(n!==s&&a!==o||n===0&&Ph(r,e,t)||s===0&&Ph(r,i,t)||a===0&&Ph(e,r,i)||o===0&&Ph(e,t,i))}function Ph(r,t,e){return t.x<=Math.max(r.x,e.x)&&t.x>=Math.min(r.x,e.x)&&t.y<=Math.max(r.y,e.y)&&t.y>=Math.min(r.y,e.y)}function Lh(r){return r>0?1:r<0?-1:0}function q_(r,t){let e=r;do{if(e.i!==r.i&&e.next.i!==r.i&&e.i!==t.i&&e.next.i!==t.i&&rv(e,e.next,r,t))return!0;e=e.next}while(e!==r);return!1}function ol(r,t){return Ye(r.prev,r,r.next)<0?Ye(r,t,r.next)>=0&&Ye(r,r.prev,t)>=0:Ye(r,t,r.prev)<0||Ye(r,r.next,t)<0}function X_(r,t){let e=r,i=!1,n=(r.x+t.x)/2,s=(r.y+t.y)/2;do e.y>s!=e.next.y>s&&e.next.y!==e.y&&n<(e.next.x-e.x)*(s-e.y)/(e.next.y-e.y)+e.x&&(i=!i),e=e.next;while(e!==r);return i}function av(r,t){let e=zd(r.i,r.x,r.y),i=zd(t.i,t.x,t.y),n=r.next,s=t.prev;return r.next=t,t.prev=r,e.next=n,n.prev=e,i.next=e,e.prev=i,s.next=i,i.prev=s,i}function T0(r,t,e,i){let n=zd(r,t,e);return i?(n.next=i.next,n.prev=i,i.next.prev=n,i.next=n):(n.prev=n,n.next=n),n}function ll(r){r.next.prev=r.prev,r.prev.next=r.next,r.prevZ&&(r.prevZ.nextZ=r.nextZ),r.nextZ&&(r.nextZ.prevZ=r.prevZ)}function zd(r,t,e){return{i:r,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Y_(r,t,e,i){let n=0;for(let s=t,a=e-i;s<e;s+=i)n+=(r[a]-r[s])*(r[s+1]+r[a+1]),a=s;return n}var Bd=class{static triangulate(t,e,i=2){return P_(t,e,i)}},on=class r{static area(t){let e=t.length,i=0;for(let n=e-1,s=0;s<e;n=s++)i+=t[n].x*t[s].y-t[s].x*t[n].y;return i*.5}static isClockWise(t){return r.area(t)<0}static triangulateShape(t,e){let i=[],n=[],s=[];E0(t),A0(i,t);let a=t.length;e.forEach(E0);for(let l=0;l<e.length;l++)n.push(a),a+=e[l].length,A0(i,e[l]);let o=Bd.triangulate(i,n);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function E0(r){let t=r.length;t>2&&r[t-1].equals(r[0])&&r.pop()}function A0(r,t){for(let e=0;e<t.length;e++)r.push(t[e].x),r.push(t[e].y)}var cl=class r extends Yt{constructor(t=new Hs([new J(.5,.5),new J(-.5,.5),new J(-.5,-.5),new J(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let i=this,n=[],s=[];for(let o=0,l=t.length;o<l;o++){let c=t[o];a(c)}this.setAttribute("position",new wt(n,3)),this.setAttribute("uv",new wt(s,2)),this.computeVertexNormals();function a(o){let l=[],c=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,u=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,g=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,v=e.extrudePath,_=e.UVGenerator!==void 0?e.UVGenerator:Z_,S,y=!1,b,M,x,w;if(v){S=v.getSpacedPoints(h),y=!0,f=!1;let et=v.isCatmullRomCurve3?v.closed:!1;b=v.computeFrenetFrames(h,et),M=new I,x=new I,w=new I}f||(m=0,d=0,p=0,g=0);let P=o.extractPoints(c),A=P.shape,C=P.holes;!on.isClockWise(A)&&(A=A.reverse());for(let et=0,dt=C.length;et<dt;et++){let ot=C[et];on.isClockWise(ot)&&(C[et]=ot.reverse())}function U(et){let ot=10000000000000001e-36,It=et[0];for(let _t=1;_t<=et.length;_t++){let oe=_t%et.length,Ht=et[oe],de=Ht.x-It.x,_e=Ht.y-It.y,Ce=de*de+_e*_e,F=Math.max(Math.abs(Ht.x),Math.abs(Ht.y),Math.abs(It.x),Math.abs(It.y)),ni=ot*F*F;if(Ce<=ni){et.splice(oe,1),_t--;continue}It=Ht}}U(A),C.forEach(U);let O=C.length,G=A;for(let et=0;et<O;et++){let dt=C[et];A=A.concat(dt)}function q(et,dt,ot){return dt||Ot("ExtrudeGeometry: vec does not exist"),et.clone().addScaledVector(dt,ot)}let k=A.length;function Q(et,dt,ot){let It,_t,oe,Ht=et.x-dt.x,de=et.y-dt.y,_e=ot.x-et.x,Ce=ot.y-et.y,F=Ht*Ht+de*de,ni=Ht*Ce-de*_e;if(Math.abs(ni)>Number.EPSILON){let pe=Math.sqrt(F),Be=Math.sqrt(_e*_e+Ce*Ce),ct=dt.x-de/pe,$e=dt.y+Ht/pe,$t=ot.x-Ce/Be,ie=ot.y+_e/Be,R=(($t-ct)*Ce-(ie-$e)*_e)/(Ht*Ce-de*_e);It=ct+Ht*R-et.x,_t=$e+de*R-et.y;let T=It*It+_t*_t;if(T<=2)return new J(It,_t);oe=Math.sqrt(T/2)}else{let pe=!1;Ht>Number.EPSILON?_e>Number.EPSILON&&(pe=!0):Ht<-Number.EPSILON?_e<-Number.EPSILON&&(pe=!0):Math.sign(de)===Math.sign(Ce)&&(pe=!0),pe?(It=-de,_t=Ht,oe=Math.sqrt(F)):(It=Ht,_t=de,oe=Math.sqrt(F/2))}return new J(It/oe,_t/oe)}let V=[];for(let et=0,dt=G.length,ot=dt-1,It=et+1;et<dt;et++,ot++,It++)ot===dt&&(ot=0),It===dt&&(It=0),V[et]=Q(G[et],G[ot],G[It]);let tt=[],ut,Et=V.concat();for(let et=0,dt=O;et<dt;et++){let ot=C[et];ut=[];for(let It=0,_t=ot.length,oe=_t-1,Ht=It+1;It<_t;It++,oe++,Ht++)oe===_t&&(oe=0),Ht===_t&&(Ht=0),ut[It]=Q(ot[It],ot[oe],ot[Ht]);tt.push(ut),Et=Et.concat(ut)}let Kt;if(m===0)Kt=on.triangulateShape(G,C);else{let et=[],dt=[];for(let ot=0;ot<m;ot++){let It=ot/m,_t=d*Math.cos(It*Math.PI/2),oe=p*Math.sin(It*Math.PI/2)+g;for(let Ht=0,de=G.length;Ht<de;Ht++){let _e=q(G[Ht],V[Ht],oe);Gt(_e.x,_e.y,-_t),It===0&&et.push(_e)}for(let Ht=0,de=O;Ht<de;Ht++){let _e=C[Ht];ut=tt[Ht];let Ce=[];for(let F=0,ni=_e.length;F<ni;F++){let pe=q(_e[F],ut[F],oe);Gt(pe.x,pe.y,-_t),It===0&&Ce.push(pe)}It===0&&dt.push(Ce)}}Kt=on.triangulateShape(et,dt)}let Y=Kt.length,ft=p+g;for(let et=0;et<k;et++){let dt=f?q(A[et],Et[et],ft):A[et];y?(x.copy(b.normals[0]).multiplyScalar(dt.x),M.copy(b.binormals[0]).multiplyScalar(dt.y),w.copy(S[0]).add(x).add(M),Gt(w.x,w.y,w.z)):Gt(dt.x,dt.y,0)}for(let et=1;et<=h;et++)for(let dt=0;dt<k;dt++){let ot=f?q(A[dt],Et[dt],ft):A[dt];y?(x.copy(b.normals[et]).multiplyScalar(ot.x),M.copy(b.binormals[et]).multiplyScalar(ot.y),w.copy(S[et]).add(x).add(M),Gt(w.x,w.y,w.z)):Gt(ot.x,ot.y,u/h*et)}for(let et=m-1;et>=0;et--){let dt=et/m,ot=d*Math.cos(dt*Math.PI/2),It=p*Math.sin(dt*Math.PI/2)+g;for(let _t=0,oe=G.length;_t<oe;_t++){let Ht=q(G[_t],V[_t],It);Gt(Ht.x,Ht.y,u+ot)}for(let _t=0,oe=C.length;_t<oe;_t++){let Ht=C[_t];ut=tt[_t];for(let de=0,_e=Ht.length;de<_e;de++){let Ce=q(Ht[de],ut[de],It);y?Gt(Ce.x,Ce.y+S[h-1].y,S[h-1].x+ot):Gt(Ce.x,Ce.y,u+ot)}}}Rt(),kt();function Rt(){let et=n.length/3;if(f){let dt=0,ot=k*dt;for(let It=0;It<Y;It++){let _t=Kt[It];ze(_t[2]+ot,_t[1]+ot,_t[0]+ot)}dt=h+m*2,ot=k*dt;for(let It=0;It<Y;It++){let _t=Kt[It];ze(_t[0]+ot,_t[1]+ot,_t[2]+ot)}}else{for(let dt=0;dt<Y;dt++){let ot=Kt[dt];ze(ot[2],ot[1],ot[0])}for(let dt=0;dt<Y;dt++){let ot=Kt[dt];ze(ot[0]+k*h,ot[1]+k*h,ot[2]+k*h)}}i.addGroup(et,n.length/3-et,0)}function kt(){let et=n.length/3,dt=0;xt(G,dt),dt+=G.length;for(let ot=0,It=C.length;ot<It;ot++){let _t=C[ot];xt(_t,dt),dt+=_t.length}i.addGroup(et,n.length/3-et,1)}function xt(et,dt){let ot=et.length;for(;--ot>=0;){let It=ot,_t=ot-1;_t<0&&(_t=et.length-1);for(let oe=0,Ht=h+m*2;oe<Ht;oe++){let de=k*oe,_e=k*(oe+1),Ce=dt+It+de,F=dt+_t+de,ni=dt+_t+_e,pe=dt+It+_e;qt(Ce,F,ni,pe)}}}function Gt(et,dt,ot){l.push(et),l.push(dt),l.push(ot)}function ze(et,dt,ot){le(et),le(dt),le(ot);let It=n.length/3,_t=_.generateTopUV(i,n,It-3,It-2,It-1);xe(_t[0]),xe(_t[1]),xe(_t[2])}function qt(et,dt,ot,It){le(et),le(dt),le(It),le(dt),le(ot),le(It);let _t=n.length/3,oe=_.generateSideWallUV(i,n,_t-6,_t-3,_t-2,_t-1);xe(oe[0]),xe(oe[1]),xe(oe[3]),xe(oe[1]),xe(oe[2]),xe(oe[3])}function le(et){n.push(l[et*3+0]),n.push(l[et*3+1]),n.push(l[et*3+2])}function xe(et){s.push(et.x),s.push(et.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,i=this.parameters.options;return K_(e,i,t)}static fromJSON(t,e){let i=[];for(let s=0,a=t.shapes.length;s<a;s++){let o=e[t.shapes[s]];i.push(o)}let n=t.options.extrudePath;return n!==void 0&&(t.options.extrudePath=new lu[n.type]().fromJSON(n)),new r(i,t.options)}},Z_={generateTopUV:function(r,t,e,i,n){let s=t[e*3],a=t[e*3+1],o=t[i*3],l=t[i*3+1],c=t[n*3],h=t[n*3+1];return[new J(s,a),new J(o,l),new J(c,h)]},generateSideWallUV:function(r,t,e,i,n,s){let a=t[e*3],o=t[e*3+1],l=t[e*3+2],c=t[i*3],h=t[i*3+1],u=t[i*3+2],f=t[n*3],d=t[n*3+1],p=t[n*3+2],g=t[s*3],m=t[s*3+1],v=t[s*3+2];return Math.abs(o-h)<Math.abs(a-c)?[new J(a,1-l),new J(c,1-u),new J(f,1-p),new J(g,1-v)]:[new J(o,1-l),new J(h,1-u),new J(d,1-p),new J(m,1-v)]}};function K_(r,t,e){if(e.shapes=[],Array.isArray(r))for(let i=0,n=r.length;i<n;i++){let s=r[i];e.shapes.push(s.uuid)}else e.shapes.push(r.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var hl=class r extends fs{constructor(t=1,e=0){let i=(1+Math.sqrt(5))/2,n=[-1,i,0,1,i,0,-1,-i,0,1,-i,0,0,-1,i,0,1,i,0,-1,-i,0,1,-i,i,0,-1,i,0,1,-i,0,-1,-i,0,1],s=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(n,s,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},ul=class r extends Yt{constructor(t=[new J(0,-.5),new J(.5,0),new J(0,.5)],e=12,i=0,n=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:i,phiLength:n},e=Math.floor(e),n=Qt(n,0,Math.PI*2);let s=[],a=[],o=[],l=[],c=[],h=1/e,u=new I,f=new J,d=new I,p=new I,g=new I,m=0,v=0;for(let _=0;_<=t.length-1;_++)switch(_){case 0:m=t[_+1].x-t[_].x,v=t[_+1].y-t[_].y,d.x=v*1,d.y=-m,d.z=v*0,g.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case t.length-1:g.normalize(),l.push(g.x,g.y,g.z);break;default:m=t[_+1].x-t[_].x,v=t[_+1].y-t[_].y,d.x=v*1,d.y=-m,d.z=v*0,p.copy(d),d.x+=g.x,d.y+=g.y,d.z+=g.z,d.normalize(),l.push(d.x,d.y,d.z),g.copy(p)}for(let _=0;_<=e;_++){let S=i+_*h*n,y=Math.sin(S),b=Math.cos(S);for(let M=0;M<=t.length-1;M++){u.x=t[M].x*y,u.y=t[M].y,u.z=t[M].x*b,a.push(u.x,u.y,u.z),f.x=_/e,f.y=M/(t.length-1),o.push(f.x,f.y);let x=l[3*M+0]*y,w=l[3*M+1],P=l[3*M+0]*b;c.push(x,w,P)}}for(let _=0;_<e;_++)for(let S=0;S<t.length-1;S++){let y=S+_*t.length,b=y,M=y+t.length,x=y+t.length+1,w=y+1;s.push(b,M,w),s.push(x,w,M)}this.setIndex(s),this.setAttribute("position",new wt(a,3)),this.setAttribute("uv",new wt(o,2)),this.setAttribute("normal",new wt(c,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.points,t.segments,t.phiStart,t.phiLength)}},Oa=class r extends fs{constructor(t=1,e=0){let i=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],n=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(i,n,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},Cn=class r extends Yt{constructor(t=1,e=1,i=1,n=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:i,heightSegments:n};let s=t/2,a=e/2,o=Math.floor(i),l=Math.floor(n),c=o+1,h=l+1,u=t/o,f=e/l,d=[],p=[],g=[],m=[];for(let v=0;v<h;v++){let _=v*f-a;for(let S=0;S<c;S++){let y=S*u-s;p.push(y,-_,0),g.push(0,0,1),m.push(S/o),m.push(1-v/l)}}for(let v=0;v<l;v++)for(let _=0;_<o;_++){let S=_+c*v,y=_+c*(v+1),b=_+1+c*(v+1),M=_+1+c*v;d.push(S,y,M),d.push(y,b,M)}this.setIndex(d),this.setAttribute("position",new wt(p,3)),this.setAttribute("normal",new wt(g,3)),this.setAttribute("uv",new wt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.width,t.height,t.widthSegments,t.heightSegments)}},fl=class r extends Yt{constructor(t=.5,e=1,i=32,n=1,s=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:i,phiSegments:n,thetaStart:s,thetaLength:a},i=Math.max(3,i),n=Math.max(1,n);let o=[],l=[],c=[],h=[],u=t,f=(e-t)/n,d=new I,p=new J;for(let g=0;g<=n;g++){for(let m=0;m<=i;m++){let v=s+m/i*a;d.x=u*Math.cos(v),d.y=u*Math.sin(v),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}u+=f}for(let g=0;g<n;g++){let m=g*(i+1);for(let v=0;v<i;v++){let _=v+m,S=_,y=_+i+1,b=_+i+2,M=_+1;o.push(S,y,M),o.push(y,b,M)}}this.setIndex(o),this.setAttribute("position",new wt(l,3)),this.setAttribute("normal",new wt(c,3)),this.setAttribute("uv",new wt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},dl=class r extends Yt{constructor(t=new Hs([new J(0,.5),new J(-.5,-.5),new J(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let i=[],n=[],s=[],a=[],o=0,l=0;if(Array.isArray(t)===!1)c(t);else for(let h=0;h<t.length;h++)c(t[h]),this.addGroup(o,l,h),o+=l,l=0;this.setIndex(i),this.setAttribute("position",new wt(n,3)),this.setAttribute("normal",new wt(s,3)),this.setAttribute("uv",new wt(a,2));function c(h){let u=n.length/3,f=h.extractPoints(e),d=f.shape,p=f.holes;on.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,v=p.length;m<v;m++){let _=p[m];on.isClockWise(_)===!0&&(p[m]=_.reverse())}let g=on.triangulateShape(d,p);for(let m=0,v=p.length;m<v;m++){let _=p[m];d=d.concat(_)}for(let m=0,v=d.length;m<v;m++){let _=d[m];n.push(_.x,_.y,0),s.push(0,0,1),a.push(_.x,_.y)}for(let m=0,v=g.length;m<v;m++){let _=g[m],S=_[0]+u,y=_[1]+u,b=_[2]+u;i.push(S,y,b),l+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return $_(e,t)}static fromJSON(t,e){let i=[];for(let n=0,s=t.shapes.length;n<s;n++){let a=e[t.shapes[n]];i.push(a)}return new r(i,t.curveSegments)}};function $_(r,t){if(t.shapes=[],Array.isArray(r))for(let e=0,i=r.length;e<i;e++){let n=r[e];t.shapes.push(n.uuid)}else t.shapes.push(r.uuid);return t}var In=class r extends Yt{constructor(t=1,e=32,i=16,n=0,s=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:i,phiStart:n,phiLength:s,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),i=Math.max(2,Math.floor(i));let l=Math.min(a+o,Math.PI),c=0,h=[],u=new I,f=new I,d=[],p=[],g=[],m=[];for(let v=0;v<=i;v++){let _=[],S=v/i,y=a+S*o,b=t*Math.cos(y),M=Math.sqrt(t*t-b*b),x=0;v===0&&a===0?x=.5/e:v===i&&l===Math.PI&&(x=-.5/e);for(let w=0;w<=e;w++){let P=w/e,A=n+P*s;u.x=-M*Math.cos(A),u.y=b,u.z=M*Math.sin(A),p.push(u.x,u.y,u.z),f.copy(u).normalize(),g.push(f.x,f.y,f.z),m.push(P+x,1-S),_.push(c++)}h.push(_)}for(let v=0;v<i;v++)for(let _=0;_<e;_++){let S=h[v][_+1],y=h[v][_],b=h[v+1][_],M=h[v+1][_+1];(v!==0||a>0)&&d.push(S,y,M),(v!==i-1||l<Math.PI)&&d.push(y,b,M)}this.setIndex(d),this.setAttribute("position",new wt(p,3)),this.setAttribute("normal",new wt(g,3)),this.setAttribute("uv",new wt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},pl=class r extends fs{constructor(t=1,e=0){let i=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],n=[2,1,0,0,3,2,1,3,0,2,3,1];super(i,n,t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new r(t.radius,t.detail)}},ml=class r extends Yt{constructor(t=1,e=.4,i=12,n=48,s=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:i,tubularSegments:n,arc:s,thetaStart:a,thetaLength:o},i=Math.floor(i),n=Math.floor(n);let l=[],c=[],h=[],u=[],f=new I,d=new I,p=new I;for(let g=0;g<=i;g++){let m=a+g/i*o;for(let v=0;v<=n;v++){let _=v/n*s;d.x=(t+e*Math.cos(m))*Math.cos(_),d.y=(t+e*Math.cos(m))*Math.sin(_),d.z=e*Math.sin(m),c.push(d.x,d.y,d.z),f.x=t*Math.cos(_),f.y=t*Math.sin(_),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(v/n),u.push(g/i)}}for(let g=1;g<=i;g++)for(let m=1;m<=n;m++){let v=(n+1)*g+m-1,_=(n+1)*(g-1)+m-1,S=(n+1)*(g-1)+m,y=(n+1)*g+m;l.push(v,_,y),l.push(_,S,y)}this.setIndex(l),this.setAttribute("position",new wt(c,3)),this.setAttribute("normal",new wt(h,3)),this.setAttribute("uv",new wt(u,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},gl=class r extends Yt{constructor(t=1,e=.4,i=64,n=8,s=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:i,radialSegments:n,p:s,q:a},i=Math.floor(i),n=Math.floor(n);let o=[],l=[],c=[],h=[],u=new I,f=new I,d=new I,p=new I,g=new I,m=new I,v=new I;for(let S=0;S<=i;++S){let y=S/i*s*Math.PI*2;_(y,s,a,t,d),_(y+.01,s,a,t,p),m.subVectors(p,d),v.addVectors(p,d),g.crossVectors(m,v),v.crossVectors(g,m),g.normalize(),v.normalize();for(let b=0;b<=n;++b){let M=b/n*Math.PI*2,x=-e*Math.cos(M),w=e*Math.sin(M);u.x=d.x+(x*v.x+w*g.x),u.y=d.y+(x*v.y+w*g.y),u.z=d.z+(x*v.z+w*g.z),l.push(u.x,u.y,u.z),f.subVectors(u,d).normalize(),c.push(f.x,f.y,f.z),h.push(S/i),h.push(b/n)}}for(let S=1;S<=i;S++)for(let y=1;y<=n;y++){let b=(n+1)*(S-1)+(y-1),M=(n+1)*S+(y-1),x=(n+1)*S+y,w=(n+1)*(S-1)+y;o.push(b,M,w),o.push(M,x,w)}this.setIndex(o),this.setAttribute("position",new wt(l,3)),this.setAttribute("normal",new wt(c,3)),this.setAttribute("uv",new wt(h,2));function _(S,y,b,M,x){let w=Math.cos(S),P=Math.sin(S),A=b/y*S,C=Math.cos(A);x.x=M*(2+C)*.5*w,x.y=M*(2+C)*P*.5,x.z=M*Math.sin(A)*.5}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new r(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},vl=class r extends Yt{constructor(t=new Na(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),e=64,i=1,n=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:i,radialSegments:n,closed:s};let a=t.computeFrenetFrames(e,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new I,l=new I,c=new J,h=new I,u=[],f=[],d=[],p=[];g(),this.setIndex(p),this.setAttribute("position",new wt(u,3)),this.setAttribute("normal",new wt(f,3)),this.setAttribute("uv",new wt(d,2));function g(){for(let S=0;S<e;S++)m(S);m(s===!1?e:0),_(),v()}function m(S){h=t.getPointAt(S/e,h);let y=a.normals[S],b=a.binormals[S];for(let M=0;M<=n;M++){let x=M/n*Math.PI*2,w=Math.sin(x),P=-Math.cos(x);l.x=P*y.x+w*b.x,l.y=P*y.y+w*b.y,l.z=P*y.z+w*b.z,l.normalize(),f.push(l.x,l.y,l.z),o.x=h.x+i*l.x,o.y=h.y+i*l.y,o.z=h.z+i*l.z,u.push(o.x,o.y,o.z)}}function v(){for(let S=1;S<=e;S++)for(let y=1;y<=n;y++){let b=(n+1)*(S-1)+(y-1),M=(n+1)*S+(y-1),x=(n+1)*S+y,w=(n+1)*(S-1)+y;p.push(b,M,w),p.push(M,x,w)}}function _(){for(let S=0;S<=e;S++)for(let y=0;y<=n;y++)c.x=S/e,c.y=y/n,d.push(c.x,c.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new r(new lu[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},xl=class extends Yt{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],i=new Set,n=new I,s=new I;if(t.index!==null){let a=t.attributes.position,o=t.index,l=t.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let u=l[c],f=u.start,d=u.count;for(let p=f,g=Math.min(o.count,f+d);p<g;p+=3)for(let m=0;m<3;m++){let v=o.getX(p+m),_=o.getX(p+(m+1)%3);n.fromBufferAttribute(a,v),s.fromBufferAttribute(a,_),R0(n,s,i)===!0&&(e.push(n.x,n.y,n.z),e.push(s.x,s.y,s.z))}}}else{let a=t.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,u=3*o+(c+1)%3;n.fromBufferAttribute(a,h),s.fromBufferAttribute(a,u),R0(n,s,i)===!0&&(e.push(n.x,n.y,n.z),e.push(s.x,s.y,s.z))}}this.setAttribute("position",new wt(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function R0(r,t,e){let i=`${r.x},${r.y},${r.z}-${t.x},${t.y},${t.z}`,n=`${t.x},${t.y},${t.z}-${r.x},${r.y},${r.z}`;return e.has(i)===!0||e.has(n)===!0?!1:(e.add(i),e.add(n),!0)}var C0=Object.freeze({__proto__:null,BoxGeometry:Bs,CapsuleGeometry:Jo,CircleGeometry:jo,ConeGeometry:Ia,CylinderGeometry:Rn,DodecahedronGeometry:Qo,EdgesGeometry:tl,ExtrudeGeometry:cl,IcosahedronGeometry:hl,LatheGeometry:ul,OctahedronGeometry:Oa,PlaneGeometry:Cn,PolyhedronGeometry:fs,RingGeometry:fl,ShapeGeometry:dl,SphereGeometry:In,TetrahedronGeometry:pl,TorusGeometry:ml,TorusKnotGeometry:gl,TubeGeometry:vl,WireframeGeometry:xl}),_l=class extends ci{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new lt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}};function Nr(r){let t={};for(let e in r){t[e]={};for(let i in r[e]){let n=r[e][i];if(I0(n))n.isRenderTargetTexture?(St("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][i]=null):t[e][i]=n.clone();else if(Array.isArray(n))if(I0(n[0])){let s=[];for(let a=0,o=n.length;a<o;a++)s[a]=n[a].clone();t[e][i]=s}else t[e][i]=n.slice();else t[e][i]=n}}return t}function Ii(r){let t={};for(let e=0;e<r.length;e++){let i=Nr(r[e]);for(let n in i)t[n]=i[n]}return t}function I0(r){return r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)}function J_(r){let t=[];for(let e=0;e<r.length;e++)t.push(r[e].clone());return t}function Pp(r){let t=r.getRenderTarget();return t===null?r.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ge.workingColorSpace}var Lp={clone:Nr,merge:Ii},j_=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Q_=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Le=class extends ci{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=j_,this.fragmentShader=Q_,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Nr(t.uniforms),this.uniformsGroups=J_(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let n in this.uniforms){let a=this.uniforms[n].value;a&&a.isTexture?e.uniforms[n]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[n]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[n]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[n]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[n]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[n]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[n]={type:"m4",value:a.toArray()}:e.uniforms[n]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let i={};for(let n in this.extensions)this.extensions[n]===!0&&(i[n]=!0);return Object.keys(i).length>0&&(e.extensions=i),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let i in t.uniforms){let n=t.uniforms[i];switch(this.uniforms[i]={},n.type){case"t":this.uniforms[i].value=e[n.value]||null;break;case"c":this.uniforms[i].value=new lt().setHex(n.value);break;case"v2":this.uniforms[i].value=new J().fromArray(n.value);break;case"v3":this.uniforms[i].value=new I().fromArray(n.value);break;case"v4":this.uniforms[i].value=new ae().fromArray(n.value);break;case"m3":this.uniforms[i].value=new ne().fromArray(n.value);break;case"m4":this.uniforms[i].value=new Jt().fromArray(n.value);break;default:this.uniforms[i].value=n.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let i in t.extensions)this.extensions[i]=t.extensions[i];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},za=class extends Le{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Xn=class extends ci{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new lt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$n,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},yl=class extends Xn{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new J(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new lt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new lt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new lt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return Qt(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return Mi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){Mi('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},Sl=class extends ci{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new lt(16777215),this.specular=new lt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$n,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.combine=Ja,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ml=class extends ci{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new lt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$n,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},bl=class extends ci{constructor(t){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$n,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(t)}copy(t){return super.copy(t),this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this}},wl=class extends ci{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new lt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new lt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$n,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new cn,this.combine=Ja,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Ba=class extends ci{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=xp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ka=class extends ci{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Tl=class extends ci{constructor(t){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new lt(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=$n,this.normalScale=new J(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={MATCAP:""},this.color.copy(t.color),this.matcap=t.matcap,this.map=t.map,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this.fog=t.fog,this}},El=class extends _i{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function wn(r,t){return!r||r.constructor===t?r:typeof t.BYTES_PER_ELEMENT=="number"?new t(r):Array.prototype.slice.call(r)}function da(r){return r!==void 0&&r.inTangents!==void 0&&r.outTangents!==void 0}function ov(r){function t(n,s){return r[n]-r[s]}let e=r.length,i=new Array(e);for(let n=0;n!==e;++n)i[n]=n;return i.sort(t),i}function kd(r,t,e){let i=r.length,n=new r.constructor(i);for(let s=0,a=0;a!==i;++s){let o=e[s]*t;for(let l=0;l!==t;++l)n[a++]=r[o+l]}return n}function lv(r,t,e,i){let n=1,s=r[0];for(;s!==void 0&&s[i]===void 0;)s=r[n++];if(s===void 0)return;let a=s[i];if(a!==void 0)if(Array.isArray(a))do a=s[i],a!==void 0&&(t.push(s.time),e.push(...a)),s=r[n++];while(s!==void 0);else if(a.toArray!==void 0)do a=s[i],a!==void 0&&(t.push(s.time),a.toArray(e,e.length)),s=r[n++];while(s!==void 0);else do a=s[i],a!==void 0&&(t.push(s.time),e.push(a)),s=r[n++];while(s!==void 0)}function ty(r,t,e,i,n=30){let s=r.clone();s.name=t;let a=[];for(let l=0;l<s.tracks.length;++l){let c=s.tracks[l],h=c.getValueSize(),u=[],f=[];for(let d=0;d<c.times.length;++d){let p=c.times[d]*n;if(!(p<e||p>=i)){u.push(c.times[d]);for(let g=0;g<h;++g)f.push(c.values[d*h+g])}}u.length!==0&&(c.times=wn(u,c.times.constructor),c.values=wn(f,c.values.constructor),a.push(c))}s.tracks=a;let o=1/0;for(let l=0;l<s.tracks.length;++l)o>s.tracks[l].times[0]&&(o=s.tracks[l].times[0]);for(let l=0;l<s.tracks.length;++l)s.tracks[l].shift(-1*o);return s.resetDuration(),s}function ey(r,t=0,e=r,i=30){i<=0&&(i=30);let n=e.tracks.length,s=t/i;for(let a=0;a<n;++a){let o=e.tracks[a],l=o.ValueTypeName;if(l==="bool"||l==="string")continue;let c=r.tracks.find(function(v){return v.name===o.name&&v.ValueTypeName===l});if(c===void 0)continue;let h=0,u=o.getValueSize();o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(h=u/3);let f=0,d=c.getValueSize();c.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(f=d/3);let p=o.times.length-1,g;if(s<=o.times[0]){let v=h,_=u-h;g=o.values.slice(v,_)}else if(s>=o.times[p]){let v=p*u+h,_=v+u-h;g=o.values.slice(v,_)}else{let v=o.createInterpolant();v.evaluate(s),g=v.resultBuffer.slice()}l==="quaternion"&&new ai().fromArray(g).normalize().conjugate().toArray(g);let m=c.times.length;for(let v=0;v<m;++v)if(l==="quaternion")for(let _=0;_<d;_+=4){let S=v*d+_;ai.multiplyQuaternionsFlat(c.values,S,g,0,c.values,S)}else{let _=v*d+f,S=d-f*2;for(let y=0;y<S;++y)c.values[_+y]-=g[y]}}return r.blendMode=gf,r}var cu=class{static convertArray(t,e){return wn(t,e)}static isTypedArray(t){return Zg(t)}static hasTangents(t){return da(t)}static getKeyframeOrder(t){return ov(t)}static sortedArray(t,e,i){return kd(t,e,i)}static flattenJSON(t,e,i,n){lv(t,e,i,n)}static subclip(t,e,i,n,s=30){return ty(t,e,i,n,s)}static makeClipAdditive(t,e=0,i=t,n=30){return ey(t,e,i,n)}},ds=class{constructor(t,e,i,n){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=n!==void 0?n:new e.constructor(i),this.sampleValues=e,this.valueSize=i,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,i=this._cachedIndex,n=e[i],s=e[i-1];t:{e:{let a;i:{n:if(!(t<n)){for(let o=i+2;;){if(n===void 0){if(t<s)break n;return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}if(i===o)break;if(s=n,n=e[++i],t<n)break e}a=e.length;break i}if(!(t>=s)){let o=e[1];t<o&&(i=2,s=o);for(let l=i-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===l)break;if(n=s,s=e[--i-1],t>=s)break e}a=i,i=0;break i}break t}for(;i<a;){let o=i+a>>>1;t<e[o]?a=o:i=o+1}if(n=e[i],s=e[i-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===void 0)return i=e.length,this._cachedIndex=i,this.copySampleValue_(i-1)}this._cachedIndex=i,this.intervalChanged_(i,s,n)}return this.interpolate_(i,s,t,n)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,i=this.sampleValues,n=this.valueSize,s=t*n;for(let a=0;a!==n;++a)e[a]=i[s+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Al=class extends ds{constructor(t,e,i,n){super(t,e,i,n),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ps,endingEnd:Ps}}intervalChanged_(t,e,i){let n=this.parameterPositions,s=t-2,a=t+1,o=n[s],l=n[a];if(o===void 0)switch(this.getSettings_().endingStart){case Ls:s=t,o=2*e-i;break;case va:s=n.length-2,o=e+n[s]-n[s+1];break;default:s=t,o=i}if(l===void 0)switch(this.getSettings_().endingEnd){case Ls:a=t,l=2*i-e;break;case va:a=1,l=i+n[1]-n[0];break;default:a=t-1,l=e}let c=(i-e)*.5,h=this.valueSize;this._weightPrev=c/(e-o),this._weightNext=c/(l-i),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(t,e,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(i-e)/(n-e),g=p*p,m=g*p,v=-f*m+2*f*g-f*p,_=(1+f)*m+(-1.5-2*f)*g+(-.5+f)*p+1,S=(-1-d)*m+(1.5+d)*g+.5*p,y=d*m-d*g;for(let b=0;b!==o;++b)s[b]=v*a[h+b]+_*a[c+b]+S*a[l+b]+y*a[u+b];return s}},Ha=class extends ds{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=(i-e)/(n-e),u=1-h;for(let f=0;f!==o;++f)s[f]=a[c+f]*u+a[l+f]*h;return s}},Rl=class extends ds{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t){return this.copySampleValue_(t-1)}},Cl=class extends ds{interpolate_(t,e,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=t*o,c=l-o,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(i-e)/(n-e),g=1-p;for(let m=0;m!==o;++m)s[m]=a[c+m]*g+a[l+m]*p;return s}let f=o*2,d=t-1;for(let p=0;p!==o;++p){let g=a[c+p],m=a[l+p],v=d*f+p*2,_=u[v],S=u[v+1],y=t*f+p*2,b=h[y],M=h[y+1],x=ny(i,e,_,b,n);s[p]=cv(x,g,S,M,m)}return s}};function cv(r,t,e,i,n){let s=1-r;return s*s*s*t+3*s*s*r*e+3*s*r*r*i+r*r*r*n}function iy(r,t,e,i,n){let s=1-r;return 3*s*s*(e-t)+6*s*r*(i-e)+3*r*r*(n-i)}function ny(r,t,e,i,n){let s=(r-t)/(n-t);for(let a=0;a<8;a++){let o=cv(s,t,e,i,n)-r;if(Math.abs(o)<1e-10)break;let l=iy(s,t,e,i,n);if(Math.abs(l)<1e-10)break;s=Math.max(0,Math.min(1,s-o/l))}return s}var Oi=class{constructor(t,e,i,n){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=wn(e,this.TimeBufferType),this.values=wn(i,this.ValueBufferType),this.setInterpolation(n||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,i;if(e.toJSON!==this.toJSON)i=e.toJSON(t);else{i={name:t.name,times:wn(t.times,Array),values:wn(t.values,Array)};let n=t.getInterpolation();n!==t.DefaultInterpolation&&(i.interpolation=n),da(t.settings)&&(i.settings={inTangents:wn(t.settings.inTangents,Array),outTangents:wn(t.settings.outTangents,Array)})}return i.type=t.ValueTypeName,i}InterpolantFactoryMethodDiscrete(t){return new Rl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ha(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Al(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Cl(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case ga:e=this.InterpolantFactoryMethodDiscrete;break;case ko:e=this.InterpolantFactoryMethodLinear;break;case Ro:e=this.InterpolantFactoryMethodSmooth;break;case Wh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let i="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(i);return St("KeyframeTrack:",i),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ga;case this.InterpolantFactoryMethodLinear:return ko;case this.InterpolantFactoryMethodSmooth:return Ro;case this.InterpolantFactoryMethodBezier:return Wh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]+=t;da(this.settings)&&(P0(this.settings.inTangents,t),P0(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let i=0,n=e.length;i!==n;++i)e[i]*=t;da(this.settings)&&(L0(this.settings.inTangents,t),L0(this.settings.outTangents,t))}return this}trim(t,e){let i=this.times,n=i.length,s=0,a=n-1;for(;s!==n&&i[s]<t;)++s;for(;a!==-1&&i[a]>e;)--a;if(++a,s!==0||a!==n){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=i.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ot("KeyframeTrack: Invalid value size in track.",this),t=!1);let i=this.times,n=this.values,s=i.length;s===0&&(Ot("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==s;o++){let l=i[o];if(typeof l=="number"&&isNaN(l)){Ot("KeyframeTrack: Time is not a valid number.",this,o,l),t=!1;break}if(a!==null&&a>l){Ot("KeyframeTrack: Out of order keys.",this,o,l,a),t=!1;break}a=l}if(n!==void 0&&Zg(n))for(let o=0,l=n.length;o!==l;++o){let c=n[o];if(isNaN(c)){Ot("KeyframeTrack: Value is not a valid number.",this,o,c),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),i=this.getValueSize(),n=this.getInterpolation()===Ro,s=t.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=t[o],h=t[o+1];if(c!==h&&(o!==1||c!==t[0]))if(n)l=!0;else{let u=o*i,f=u-i,d=u+i;for(let p=0;p!==i;++p){let g=e[u+p];if(g!==e[f+p]||g!==e[d+p]){l=!0;break}}}if(l){if(o!==a){t[a]=t[o];let u=o*i,f=a*i;for(let d=0;d!==i;++d)e[f+d]=e[u+d]}++a}}if(s>0){t[a]=t[s];for(let o=s*i,l=a*i,c=0;c!==i;++c)e[l+c]=e[o+c];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*i)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),i=this.constructor,n=new i(this.name,t,e);return n.createInterpolant=this.createInterpolant,da(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function P0(r,t){for(let e=0,i=r.length;e!==i;e+=2)r[e]+=t}function L0(r,t){for(let e=0,i=r.length;e!==i;e+=2)r[e]*=t}Oi.prototype.ValueTypeName="";Oi.prototype.TimeBufferType=Float32Array;Oi.prototype.ValueBufferType=Float32Array;Oi.prototype.DefaultInterpolation=ko;var Yn=class extends Oi{constructor(t,e,i){super(t,e,i)}};Yn.prototype.ValueTypeName="bool";Yn.prototype.ValueBufferType=Array;Yn.prototype.DefaultInterpolation=ga;Yn.prototype.InterpolantFactoryMethodLinear=void 0;Yn.prototype.InterpolantFactoryMethodSmooth=void 0;var Ga=class extends Oi{constructor(t,e,i,n){super(t,e,i,n)}};Ga.prototype.ValueTypeName="color";var Mr=class extends Oi{constructor(t,e,i,n){super(t,e,i,n)}};Mr.prototype.ValueTypeName="number";var Il=class extends ds{constructor(t,e,i,n){super(t,e,i,n)}interpolate_(t,e,i,n){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(i-e)/(n-e),c=t*o;for(let h=c+o;c!==h;c+=4)ai.slerpFlat(s,0,a,c-o,a,c,l);return s}},br=class extends Oi{constructor(t,e,i,n){super(t,e,i,n)}InterpolantFactoryMethodLinear(t){return new Il(this.times,this.values,this.getValueSize(),t)}};br.prototype.ValueTypeName="quaternion";br.prototype.InterpolantFactoryMethodSmooth=void 0;var Zn=class extends Oi{constructor(t,e,i){super(t,e,i)}};Zn.prototype.ValueTypeName="string";Zn.prototype.ValueBufferType=Array;Zn.prototype.DefaultInterpolation=ga;Zn.prototype.InterpolantFactoryMethodLinear=void 0;Zn.prototype.InterpolantFactoryMethodSmooth=void 0;var Va=class extends Oi{constructor(t,e,i,n){super(t,e,i,n)}};Va.prototype.ValueTypeName="vector";var Gs=class{constructor(t="",e=-1,i=[],n=Lc){this.name=t,this.tracks=i,this.duration=e,this.blendMode=n,this.uuid=pn(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],i=t.tracks,n=1/(t.fps||1);for(let a=0,o=i.length;a!==o;++a)e.push(ry(i[a]).scale(n));let s=new this(t.name,t.duration,e,t.blendMode);return s.uuid=t.uuid,s.userData=JSON.parse(t.userData||"{}"),s}static toJSON(t){let e=[],i=t.tracks,n={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let s=0,a=i.length;s!==a;++s)e.push(Oi.toJSON(i[s]));return n}static CreateFromMorphTargetSequence(t,e,i,n){let s=e.length,a=[];for(let o=0;o<s;o++){let l=[],c=[];l.push((o+s-1)%s,o,(o+1)%s),c.push(0,1,0);let h=ov(l);l=kd(l,1,h),c=kd(c,1,h),!n&&l[0]===0&&(l.push(s),c.push(c[0])),a.push(new Mr(".morphTargetInfluences["+e[o].name+"]",l,c).scale(1/i))}return new this(t,-1,a)}static findByName(t,e){let i=t;if(!Array.isArray(t)){let n=t;i=n.geometry&&n.geometry.animations||n.animations}for(let n=0;n<i.length;n++)if(i[n].name===e)return i[n];return null}static CreateClipsFromMorphTargetSequences(t,e,i){let n={},s=/^([\w-]*?)([\d]+)$/;for(let o=0,l=t.length;o<l;o++){let c=t[o],h=c.name.match(s);if(h&&h.length>1){let u=h[1],f=n[u];f||(n[u]=f=[]),f.push(c)}}let a=[];for(let o in n)a.push(this.CreateFromMorphTargetSequence(o,n[o],e,i));return a}resetDuration(){let t=this.tracks,e=0;for(let i=0,n=t.length;i!==n;++i){let s=this.tracks[i];e=Math.max(e,s.times[s.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let i=0;i<this.tracks.length;i++)t.push(this.tracks[i].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function sy(r){switch(r.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Mr;case"vector":case"vector2":case"vector3":case"vector4":return Va;case"color":return Ga;case"quaternion":return br;case"bool":case"boolean":return Yn;case"string":return Zn}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+r)}function ry(r){if(r.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=sy(r.type);if(r.times===void 0){let i=[],n=[];lv(r.keys,i,n,"value"),r.times=i,r.values=n}let e;return t.parse!==void 0?e=t.parse(r):e=new t(r.name,r.times,r.values,r.interpolation),da(r.settings)&&(e.settings={inTangents:wn(r.settings.inTangents,Float32Array),outTangents:wn(r.settings.outTangents,Float32Array)}),e}var Tn={enabled:!1,files:{},add:function(r,t){this.enabled!==!1&&(D0(r)||(this.files[r]=t))},get:function(r){if(this.enabled!==!1&&!D0(r))return this.files[r]},remove:function(r){delete this.files[r]},clear:function(){this.files={}}};function D0(r){try{let t=r.slice(r.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var Wa=class{constructor(t,e,i){let n=this,s=!1,a=0,o=0,l,c=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=i,this._abortController=null,this.itemStart=function(h){o++,s===!1&&n.onStart!==void 0&&n.onStart(h,a,o),s=!0},this.itemEnd=function(h){a++,n.onProgress!==void 0&&n.onProgress(h,a,o),a===o&&(s=!1,n.onLoad!==void 0&&n.onLoad())},this.itemError=function(h){n.onError!==void 0&&n.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},Dp=new Wa,wi=class{constructor(t){this.manager=t!==void 0?t:Dp,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let i=this;return new Promise(function(n,s){i.load(t,n,e,s)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};wi.DEFAULT_MATERIAL_NAME="__DEFAULT";var os={},Hd=class extends Error{constructor(t,e){super(t),this.response=e}},fn=class extends wi{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,i,n){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=Tn.get(`file:${t}`);if(s!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(s),this.manager.itemEnd(t)},0);return}if(os[t]!==void 0){os[t].push({onLoad:e,onProgress:i,onError:n});return}os[t]=[],os[t].push({onLoad:e,onProgress:i,onError:n});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,l=this.responseType;fetch(a).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&St("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=os[t],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,p=d!==0,g=0,m=new ReadableStream({start(v){_();function _(){u.read().then(({done:S,value:y})=>{if(S)v.close();else{g+=y.byteLength;let b=new ProgressEvent("progress",{lengthComputable:p,loaded:g,total:d});for(let M=0,x=h.length;M<x;M++){let w=h[M];w.onProgress&&w.onProgress(b)}v.enqueue(y),_()}},S=>{v.error(S)})}}});return new Response(m)}else throw new Hd(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return c.json();default:if(o==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(o),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(p=>d.decode(p))}}}).then(c=>{Tn.add(`file:${t}`,c);let h=os[t];delete os[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=os[t];if(h===void 0)throw this.manager.itemError(t),c;delete os[t];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},hu=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=this,a=new fn(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(o){try{e(s.parse(JSON.parse(o)))}catch(l){n?n(l):Ot(l),s.manager.itemError(t)}},i,n)}parse(t){let e=[];for(let i=0;i<t.length;i++){let n=Gs.parse(t[i]);e.push(n)}return e}},uu=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=this,a=[],o=new _r,l=new fn(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(s.withCredentials);let c=0;function h(u){l.load(t[u],function(f){let d=s.parse(f,!0);a[u]={width:d.width,height:d.height,format:d.format,mipmaps:d.mipmaps},c+=1,c===6&&(d.mipmapCount===1&&(o.minFilter=Me),o.image=a,o.format=d.format,o.needsUpdate=!0,e&&e(o))},i,n)}if(Array.isArray(t))for(let u=0,f=t.length;u<f;++u)h(u);else l.load(t,function(u){let f=s.parse(u,!0);if(f.isCubemap){let d=f.mipmaps.length/f.mipmapCount;for(let p=0;p<d;p++){a[p]={mipmaps:[]};for(let g=0;g<f.mipmapCount;g++)a[p].mipmaps.push(f.mipmaps[p*f.mipmapCount+g]),a[p].format=f.format,a[p].width=f.width,a[p].height=f.height}o.image=a}else o.image.width=f.width,o.image.height=f.height,o.mipmaps=f.mipmaps;f.mipmapCount===1&&(o.minFilter=Me),o.format=f.format,o.needsUpdate=!0,e&&e(o)},i,n);return o}},oa=new WeakMap,Vs=class extends wi{constructor(t){super(t)}load(t,e,i,n){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,a=Tn.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)s.manager.itemStart(t),setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0);else{let u=oa.get(a);u===void 0&&(u=[],oa.set(a,u)),u.push({onLoad:e,onError:n})}return a}let o=_a("img");function l(){h(),e&&e(this);let u=oa.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}oa.delete(this),s.manager.itemEnd(t)}function c(u){h(),n&&n(u),Tn.remove(`image:${t}`);let f=oa.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}oa.delete(this),s.manager.itemError(t),s.manager.itemEnd(t)}function h(){o.removeEventListener("load",l,!1),o.removeEventListener("error",c,!1)}return o.addEventListener("load",l,!1),o.addEventListener("error",c,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),Tn.add(`image:${t}`,o),s.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}},fu=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=new zs;s.colorSpace=Ui;let a=new Vs(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path);let o=0;function l(c){a.load(t[c],function(h){s.images[c]=h,o++,o===6&&(s.needsUpdate=!0,e&&e(s))},void 0,n)}for(let c=0;c<t.length;++c)l(c);return s}},du=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=this,a=new li,o=new fn(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(s.withCredentials),o.load(t,function(l){let c;try{c=s.parse(l)}catch(h){n!==void 0?n(h):Ot(h);return}s._applyTexData(a,c),e&&e(a,c)},i,n),a}createDataTexture(t){let e=new li;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:Fi,t.wrapT=e.wrapT!==void 0?e.wrapT:Fi,t.magFilter=e.magFilter!==void 0?e.magFilter:Me,t.minFilter=e.minFilter!==void 0?e.minFilter:Me,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=tn),e.mipmapCount===1&&(t.minFilter=Me),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},pu=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=new Qe,a=new Vs(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){s.image=o,s.needsUpdate=!0,e!==void 0&&e(s)},i,n),s}},Pn=class extends we{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new lt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},Pl=class extends Pn{constructor(t,e,i){super(t,i),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.groundColor=new lt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Rd=new Jt,N0=new I,U0=new I,wr=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new J(512,512),this.mapType=zi,this.map=null,this.mapPass=null,this.matrix=new Jt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Wn,this._frameExtents=new J(1,1),this._viewportCount=1,this._viewports=[new ae(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;N0.setFromMatrixPosition(t.matrixWorld),e.position.copy(N0),U0.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(U0),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,i,n){Rd.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),i.setFromProjectionMatrix(Rd,t.coordinateSystem,t.reversedDepth);let s=this._frameExtents,a=n?n.z/s.x:1,o=n?n.w/s.y:1,l=n?n.x/s.x:0,c=n?n.y/s.y:0;t.coordinateSystem===Ns||t.reversedDepth?e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+l,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),e.multiply(Rd)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},Dh=new I,Nh=new ai,Vn=new I,Ln=class extends we{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Jt,this.projectionMatrix=new Jt,this.projectionMatrixInverse=new Jt,this.coordinateSystem=Hi,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(Dh,Nh,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Dh,Nh,Vn.set(1,1,1)).invert()}updateWorldMatrix(t,e,i=!1){let n=super.updateWorldMatrix(t,e,i);return this.matrixWorld.decompose(Dh,Nh,Vn),Vn.x===1&&Vn.y===1&&Vn.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Dh,Nh,Vn.set(1,1,1)).invert(),n}clone(){return new this.constructor().copy(this)}},Cs=new I,F0=new J,O0=new J,Xe=class extends Ln{constructor(t=50,e=1,i=.1,n=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=i,this.far=n,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=fr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(hr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return fr*2*Math.atan(Math.tan(hr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,i){Cs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Cs.x,Cs.y).multiplyScalar(-t/Cs.z),Cs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),i.set(Cs.x,Cs.y).multiplyScalar(-t/Cs.z)}getViewSize(t,e){return this.getViewBounds(t,F0,O0),e.subVectors(O0,F0)}setViewOffset(t,e,i,n,s,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(hr*.5*this.fov)/this.zoom,i=2*e,n=this.aspect*i,s=-.5*n,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*n/l,e-=a.offsetY*i/c,n*=a.width/l,i*=a.height/c}let o=this.filmOffset;o!==0&&(s+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+n,e,e-i,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Gd=class extends wr{constructor(){super(new Xe(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,i=fr*2*t.angle*this.focus,n=this.mapSize.width/this.mapSize.height*this.aspect,s=t.distance||e.far;(i!==e.fov||n!==e.aspect||s!==e.far)&&(e.fov=i,e.aspect=n,e.far=s,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},Ll=class extends Pn{constructor(t,e,i=0,n=Math.PI/3,s=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.target=new we,this.distance=i,this.angle=n,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new Gd}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},Vd=class extends wr{constructor(){super(new Xe(90,1,.5,500)),this.isPointLightShadow=!0}},Dl=class extends Pn{constructor(t,e,i=0,n=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=i,this.decay=n,this.shadow=new Vd}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Tr=class extends Ln{constructor(t=-1,e=1,i=1,n=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=i,this.bottom=n,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,i,n,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=i,this.view.offsetY=n,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),i=(this.right+this.left)/2,n=(this.top+this.bottom)/2,s=i-t,a=i+t,o=n+e,l=n-e;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Wd=class extends wr{constructor(){super(new Tr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Er=class extends Pn{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(we.DEFAULT_UP),this.updateMatrix(),this.target=new we,this.shadow=new Wd}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},Nl=class extends Pn{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}},Ul=class extends Pn{constructor(t,e,i=10,n=10){super(t,e),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=i,this.height=n}get power(){return this.intensity*this.width*this.height*Math.PI}set power(t){this.intensity=t/(this.width*this.height*Math.PI)}copy(t,e){return super.copy(t,e),this.width=t.width,this.height=t.height,this}toJSON(t){let e=super.toJSON(t);return e.object.width=this.width,e.object.height=this.height,e}},qa=class{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let t=0;t<9;t++)this.coefficients.push(new I)}set(t){for(let e=0;e<9;e++)this.coefficients[e].copy(t[e]);return this}zero(){for(let t=0;t<9;t++)this.coefficients[t].set(0,0,0);return this}getAt(t,e){let i=t.x,n=t.y,s=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.282095),e.addScaledVector(a[1],.488603*n),e.addScaledVector(a[2],.488603*s),e.addScaledVector(a[3],.488603*i),e.addScaledVector(a[4],1.092548*(i*n)),e.addScaledVector(a[5],1.092548*(n*s)),e.addScaledVector(a[6],.315392*(3*s*s-1)),e.addScaledVector(a[7],1.092548*(i*s)),e.addScaledVector(a[8],.546274*(i*i-n*n)),e}getIrradianceAt(t,e){let i=t.x,n=t.y,s=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.886227),e.addScaledVector(a[1],2*.511664*n),e.addScaledVector(a[2],2*.511664*s),e.addScaledVector(a[3],2*.511664*i),e.addScaledVector(a[4],2*.429043*i*n),e.addScaledVector(a[5],2*.429043*n*s),e.addScaledVector(a[6],.743125*s*s-.247708),e.addScaledVector(a[7],2*.429043*i*s),e.addScaledVector(a[8],.429043*(i*i-n*n)),e}add(t){for(let e=0;e<9;e++)this.coefficients[e].add(t.coefficients[e]);return this}addScaledSH(t,e){for(let i=0;i<9;i++)this.coefficients[i].addScaledVector(t.coefficients[i],e);return this}scale(t){for(let e=0;e<9;e++)this.coefficients[e].multiplyScalar(t);return this}lerp(t,e){for(let i=0;i<9;i++)this.coefficients[i].lerp(t.coefficients[i],e);return this}equals(t){for(let e=0;e<9;e++)if(!this.coefficients[e].equals(t.coefficients[e]))return!1;return!0}copy(t){return this.set(t.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(t,e=0){let i=this.coefficients;for(let n=0;n<9;n++)i[n].fromArray(t,e+n*3);return this}toArray(t=[],e=0){let i=this.coefficients;for(let n=0;n<9;n++)i[n].toArray(t,e+n*3);return t}static getBasisAt(t,e){let i=t.x,n=t.y,s=t.z;e[0]=.282095,e[1]=.488603*n,e[2]=.488603*s,e[3]=.488603*i,e[4]=1.092548*i*n,e[5]=1.092548*n*s,e[6]=.315392*(3*s*s-1),e[7]=1.092548*i*s,e[8]=.546274*(i*i-n*n)}},Fl=class extends Pn{constructor(t=new qa,e=1){super(void 0,e),Mi('LightProbe: "LightProbe" has been removed. Use "LightProbeGrid" or "Scene.environment" instead.'),this.isLightProbe=!0,this.type="LightProbe",this.sh=t}copy(t,e){return super.copy(t,e),this.sh.copy(t.sh),this}toJSON(t){let e=super.toJSON(t);return e.object.sh=this.sh.toArray(),e}},z0={},Ol=class r extends wi{constructor(t){super(t),this.textures={}}load(t,e,i,n){let s=this,a=new fn(s.manager);a.setPriority(s.priority),a.setCache(s.cache),a.setPath(s.path),a.setRequestHeader(s.requestHeader),a.setWithCredentials(s.withCredentials),a.load(t,function(o){try{e(s.parse(JSON.parse(o)))}catch(l){n?n(l):Ot(l),s.manager.itemError(t)}},i,n)}parse(t){let e=this.createMaterialFromType(t.type);return e.fromJSON(t,this.textures),e}setTextures(t){return this.textures=t,this}createMaterialFromType(t){return r.createMaterialFromType(t)}static createMaterialFromType(t){let i={ShadowMaterial:_l,SpriteMaterial:wa,RawShaderMaterial:za,ShaderMaterial:Le,PointsMaterial:Aa,MeshPhysicalMaterial:yl,MeshStandardMaterial:Xn,MeshPhongMaterial:Sl,MeshToonMaterial:Ml,MeshNormalMaterial:bl,MeshLambertMaterial:wl,MeshDepthMaterial:Ba,MeshDistanceMaterial:ka,MeshBasicMaterial:un,MeshMatcapMaterial:Tl,LineDashedMaterial:El,LineBasicMaterial:_i,Material:ci,...z0}[t],n;return i===void 0?(Mi(`MaterialLoader: Unknown material type "${t}". Use .registerMaterial() before starting the deserialization process.`),n=new ci):n=new i,n}static registerMaterial(t,e){z0[t]=e}},Xa=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}},zl=class extends Yt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},Bl=class extends vr{constructor(t,e,i=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){let e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){let e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}},kl=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=this,a=new fn(s.manager);a.setPriority(s.priority),a.setCache(s.cache),a.setPath(s.path),a.setRequestHeader(s.requestHeader),a.setWithCredentials(s.withCredentials),a.load(t,function(o){try{e(s.parse(JSON.parse(o)))}catch(l){n?n(l):Ot(l),s.manager.itemError(t)}},i,n)}parse(t){let e={},i={};function n(d,p){if(e[p]!==void 0)return e[p];let m=d.interleavedBuffers[p],v=s(d,m.buffer),_=fa(m.type,v),S;return m.isInstancedInterleavedBuffer?S=new Bl(_,m.stride,m.meshPerAttribute):S=new vr(_,m.stride),S.uuid=m.uuid,m.usage!==void 0&&S.setUsage(m.usage),e[p]=S,S}function s(d,p){if(i[p]!==void 0)return i[p];let m=d.arrayBuffers[p],v=new Uint32Array(m).buffer;return i[p]=v,v}let a=t.isInstancedBufferGeometry?new zl:new Yt;t.isInstancedBufferGeometry&&typeof t.instanceCount=="number"&&(a.instanceCount=t.instanceCount);let o=t.data.index;if(o!==void 0){let d=fa(o.type,o.array);a.setIndex(new ve(d,1))}let l=t.data.attributes;for(let d in l){let p=l[d],g;if(p.isInterleavedBufferAttribute){let m=n(t.data,p.data);g=new Os(m,p.itemSize,p.offset,p.normalized)}else{let m=fa(p.type,p.array);p.isInstancedBufferAttribute?g=new Vi(m,p.itemSize,p.normalized,p.meshPerAttribute):g=new ve(m,p.itemSize,p.normalized)}p.name!==void 0&&(g.name=p.name),p.usage!==void 0&&g.setUsage(p.usage),p.gpuType!==void 0&&(g.gpuType=p.gpuType),a.setAttribute(d,g)}let c=t.data.morphAttributes;if(c)for(let d in c){let p=c[d],g=[];for(let m=0,v=p.length;m<v;m++){let _=p[m],S;if(_.isInterleavedBufferAttribute){let y=n(t.data,_.data);S=new Os(y,_.itemSize,_.offset,_.normalized)}else{let y=fa(_.type,_.array);S=new ve(y,_.itemSize,_.normalized)}_.name!==void 0&&(S.name=_.name),_.usage!==void 0&&S.setUsage(_.usage),_.gpuType!==void 0&&(S.gpuType=_.gpuType),g.push(S)}a.morphAttributes[d]=g}t.data.morphTargetsRelative&&(a.morphTargetsRelative=!0);let u=t.data.groups||t.data.drawcalls||t.data.offsets;if(u!==void 0)for(let d=0,p=u.length;d!==p;++d){let g=u[d],m=g.count===null?1/0:g.count;a.addGroup(g.start,m,g.materialIndex)}let f=t.data.boundingSphere;return f!==void 0&&(a.boundingSphere=new oi().fromJSON(f)),t.name&&(a.name=t.name),t.userData&&(a.userData=t.userData),a}},Cd={},mu=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=this,a=this.path===""?Xa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||a;let o=new fn(this.manager);o.setPriority(this.priority),o.setCache(this.cache),o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(t,function(l){let c=null;try{c=JSON.parse(l)}catch(u){n!==void 0&&n(u),Ot("ObjectLoader: Can't parse "+t+".",u.message);return}let h=c.metadata;if(h===void 0||h.type===void 0||h.type.toLowerCase()==="geometry"){n!==void 0&&n(new Error("THREE.ObjectLoader: Can't load "+t)),Ot("ObjectLoader: Can't load "+t);return}s.parse(c,e)},i,n)}async loadAsync(t,e){let i=this,n=this.path===""?Xa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||n;let s=new fn(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials);let a=await s.loadAsync(t,e),o;try{o=JSON.parse(a)}catch(c){throw new Error("THREE.ObjectLoader: Can't parse "+t+". "+c.message)}let l=o.metadata;if(l===void 0||l.type===void 0||l.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+t);return await i.parseAsync(o)}parse(t,e){let i=this.parseAnimations(t.animations),n=this.parseShapes(t.shapes),s=this.parseGeometries(t.geometries,n),a=this.parseImages(t.images,function(){e!==void 0&&e(c)}),o=this.parseTextures(t.textures,a),l=this.parseMaterials(t.materials,o),c=this.parseObject(t.object,s,l,o,i),h=this.parseSkeletons(t.skeletons,c);if(this.bindSkeletons(c,h),this.bindLightTargets(c),e!==void 0){let u=!1;for(let f in a)if(a[f].data instanceof HTMLImageElement){u=!0;break}u===!1&&e(c)}return c}async parseAsync(t){let e=this.parseAnimations(t.animations),i=this.parseShapes(t.shapes),n=this.parseGeometries(t.geometries,i),s=await this.parseImagesAsync(t.images),a=this.parseTextures(t.textures,s),o=this.parseMaterials(t.materials,a),l=this.parseObject(t.object,n,o,a,e),c=this.parseSkeletons(t.skeletons,l);return this.bindSkeletons(l,c),this.bindLightTargets(l),l}static registerGeometry(t,e){Cd[t]=e}parseShapes(t){let e={};if(t!==void 0)for(let i=0,n=t.length;i<n;i++){let s=new Hs().fromJSON(t[i]);e[s.uuid]=s}return e}parseSkeletons(t,e){let i={},n={};if(e.traverse(function(s){s.isBone&&(n[s.uuid]=s)}),t!==void 0)for(let s=0,a=t.length;s<a;s++){let o=new Yo().fromJSON(t[s],n);i[o.uuid]=o}return i}parseGeometries(t,e){let i={};if(t!==void 0){let n=new kl;for(let s=0,a=t.length;s<a;s++){let o,l=t[s];switch(l.type){case"BufferGeometry":case"InstancedBufferGeometry":o=n.parse(l);break;default:l.type in C0?o=C0[l.type].fromJSON(l,e):l.type in Cd?o=Cd[l.type].fromJSON(l,e):St(`ObjectLoader: Unknown geometry type "${l.type}". Use .registerGeometry() before starting the deserialization process.`)}o.uuid=l.uuid,l.name!==void 0&&(o.name=l.name),l.userData!==void 0&&(o.userData=l.userData),i[l.uuid]=o}}return i}parseMaterials(t,e){let i={},n={};if(t!==void 0){let s=new Ol;s.setTextures(e);for(let a=0,o=t.length;a<o;a++){let l=t[a];i[l.uuid]===void 0&&(i[l.uuid]=s.parse(l)),n[l.uuid]=i[l.uuid]}}return n}parseAnimations(t){let e={};if(t!==void 0)for(let i=0;i<t.length;i++){let n=t[i],s=Gs.parse(n);e[s.uuid]=s}return e}parseImages(t,e){let i=this,n={},s;function a(l){return l=i.manager.resolveURL(l),i.manager.itemStart(l),s.load(l,function(){i.manager.itemEnd(l)},void 0,function(){i.manager.itemError(l),i.manager.itemEnd(l)})}function o(l){if(typeof l=="string"){let c=l,h=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(c)?c:i.resourcePath+c;return a(h)}else return l.data?{data:fa(l.type,l.data),width:l.width,height:l.height}:null}if(t!==void 0&&t.length>0){let l=new Wa(e);s=new Vs(l),s.setPriority(this.priority),s.setCache(this.cache),s.setCrossOrigin(this.crossOrigin);for(let c=0,h=t.length;c<h;c++){let u=t[c],f=u.url;if(Array.isArray(f)){let d=[];for(let p=0,g=f.length;p<g;p++){let m=f[p],v=o(m);v!==null&&(v instanceof HTMLImageElement?d.push(v):d.push(new li(v.data,v.width,v.height)))}n[u.uuid]=new Ji(d)}else{let d=o(u.url);n[u.uuid]=new Ji(d)}}}return n}async parseImagesAsync(t){let e=this,i={},n;async function s(a){if(typeof a=="string"){let o=a,l=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(o)?o:e.resourcePath+o;return await n.loadAsync(l)}else return a.data?{data:fa(a.type,a.data),width:a.width,height:a.height}:null}if(t!==void 0&&t.length>0){n=new Vs(this.manager),n.setPriority(this.priority),n.setCache(this.cache),n.setCrossOrigin(this.crossOrigin);for(let a=0,o=t.length;a<o;a++){let l=t[a],c=l.url;if(Array.isArray(c)){let h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u],p=await s(d);p!==null&&(p instanceof HTMLImageElement?h.push(p):h.push(new li(p.data,p.width,p.height)))}i[l.uuid]=new Ji(h)}else{let h=await s(l.url);i[l.uuid]=new Ji(h)}}}return i}parseTextures(t,e){function i(s,a){return typeof s=="number"?s:(St("ObjectLoader.parseTexture: Constant should be in numeric form.",s),a[s])}let n={};if(t!==void 0)for(let s=0,a=t.length;s<a;s++){let o=t[s];o.image===void 0&&St('ObjectLoader: No "image" specified for',o.uuid),e[o.image]===void 0&&St("ObjectLoader: Undefined image",o.image);let l=e[o.image],c=l.data,h;Array.isArray(c)?(h=new zs,c.length===6&&(h.needsUpdate=!0)):(c&&c.data?h=new li:h=new Qe,c&&(h.needsUpdate=!0)),h.source=l,h.uuid=o.uuid,o.name!==void 0&&(h.name=o.name),o.mapping!==void 0&&(h.mapping=i(o.mapping,ay)),o.channel!==void 0&&(h.channel=o.channel),o.offset!==void 0&&h.offset.fromArray(o.offset),o.repeat!==void 0&&h.repeat.fromArray(o.repeat),o.center!==void 0&&h.center.fromArray(o.center),o.rotation!==void 0&&(h.rotation=o.rotation),o.wrap!==void 0&&(h.wrapS=i(o.wrap[0],B0),h.wrapT=i(o.wrap[1],B0)),o.format!==void 0&&(h.format=o.format),o.internalFormat!==void 0&&(h.internalFormat=o.internalFormat),o.type!==void 0&&(h.type=o.type),o.colorSpace!==void 0&&(h.colorSpace=o.colorSpace),o.minFilter!==void 0&&(h.minFilter=i(o.minFilter,k0)),o.magFilter!==void 0&&(h.magFilter=i(o.magFilter,k0)),o.anisotropy!==void 0&&(h.anisotropy=o.anisotropy),o.flipY!==void 0&&(h.flipY=o.flipY),o.generateMipmaps!==void 0&&(h.generateMipmaps=o.generateMipmaps),o.mipmapsAutoUpdate!==void 0&&(h.mipmapsAutoUpdate=o.mipmapsAutoUpdate),o.premultiplyAlpha!==void 0&&(h.premultiplyAlpha=o.premultiplyAlpha),o.unpackAlignment!==void 0&&(h.unpackAlignment=o.unpackAlignment),o.compareFunction!==void 0&&(h.compareFunction=o.compareFunction),o.normalized!==void 0&&(h.normalized=o.normalized),o.userData!==void 0&&(h.userData=o.userData),n[o.uuid]=h}return n}parseObject(t,e,i,n,s){let a;function o(f){return e[f]===void 0&&St("ObjectLoader: Undefined geometry",f),e[f]}function l(f){if(f!==void 0){if(Array.isArray(f)){let d=[];for(let p=0,g=f.length;p<g;p++){let m=f[p];i[m]===void 0&&St("ObjectLoader: Undefined material",m),d.push(i[m])}return d}return i[f]===void 0&&St("ObjectLoader: Undefined material",f),i[f]}}function c(f){return n[f]===void 0&&St("ObjectLoader: Undefined texture",f),n[f]}let h,u;switch(t.type){case"Scene":a=new hn,t.background!==void 0&&(Number.isInteger(t.background)?a.background=new lt(t.background):a.background=c(t.background)),t.environment!==void 0&&(a.environment=c(t.environment)),t.fog!==void 0&&(t.fog.type==="Fog"?a.fog=new Vo(t.fog.color,t.fog.near,t.fog.far):t.fog.type==="FogExp2"&&(a.fog=new Go(t.fog.color,t.fog.density)),t.fog.name!==""&&(a.fog.name=t.fog.name)),t.backgroundBlurriness!==void 0&&(a.backgroundBlurriness=t.backgroundBlurriness),t.backgroundIntensity!==void 0&&(a.backgroundIntensity=t.backgroundIntensity),t.backgroundRotation!==void 0&&a.backgroundRotation.fromArray(t.backgroundRotation),t.environmentIntensity!==void 0&&(a.environmentIntensity=t.environmentIntensity),t.environmentRotation!==void 0&&a.environmentRotation.fromArray(t.environmentRotation);break;case"PerspectiveCamera":a=new Xe(t.fov,t.aspect,t.near,t.far),t.focus!==void 0&&(a.focus=t.focus),t.zoom!==void 0&&(a.zoom=t.zoom),t.filmGauge!==void 0&&(a.filmGauge=t.filmGauge),t.filmOffset!==void 0&&(a.filmOffset=t.filmOffset),t.view!==void 0&&(a.view=Object.assign({},t.view)),a.updateProjectionMatrix();break;case"OrthographicCamera":a=new Tr(t.left,t.right,t.top,t.bottom,t.near,t.far),t.zoom!==void 0&&(a.zoom=t.zoom),t.view!==void 0&&(a.view=Object.assign({},t.view)),a.updateProjectionMatrix();break;case"AmbientLight":a=new Nl(t.color,t.intensity);break;case"DirectionalLight":a=new Er(t.color,t.intensity),a.target=t.target||"";break;case"PointLight":a=new Dl(t.color,t.intensity,t.distance,t.decay);break;case"RectAreaLight":a=new Ul(t.color,t.intensity,t.width,t.height);break;case"SpotLight":a=new Ll(t.color,t.intensity,t.distance,t.angle,t.penumbra,t.decay),a.target=t.target||"",t.map!==void 0&&(a.map=c(t.map));break;case"HemisphereLight":a=new Pl(t.color,t.groundColor,t.intensity);break;case"LightProbe":let f=new qa().fromArray(t.sh);a=new Fl(f,t.intensity);break;case"SkinnedMesh":h=o(t.geometry),u=l(t.material),a=new Xo(h,u),t.bindMode!==void 0&&(a.bindMode=t.bindMode),t.bindMatrix!==void 0&&a.bindMatrix.fromArray(t.bindMatrix),t.skeleton!==void 0&&(a.skeleton=t.skeleton);break;case"Mesh":h=o(t.geometry),u=l(t.material),a=new fe(h,u);break;case"InstancedMesh":h=o(t.geometry),u=l(t.material);let d=t.count,p=t.instanceMatrix,g=t.instanceColor;a=new us(h,u,d),a.instanceMatrix=new Vi(new Float32Array(p.array),16),g!==void 0&&(a.instanceColor=new Vi(new Float32Array(g.array),g.itemSize)),t.morphTexture!==void 0&&(a.morphTexture=c(t.morphTexture.uuid));break;case"BatchedMesh":h=o(t.geometry),u=l(t.material),a=new Zo(t.maxInstanceCount,t.maxVertexCount,t.maxIndexCount,u),a.geometry=h,a.perObjectFrustumCulled=t.perObjectFrustumCulled,a.sortObjects=t.sortObjects,a._drawRanges=t.drawRanges,a._reservedRanges=t.reservedRanges,a._geometryInfo=t.geometryInfo.map(m=>{let v=null,_=null;return m.boundingBox!==void 0&&(v=new di().fromJSON(m.boundingBox)),m.boundingSphere!==void 0&&(_=new oi().fromJSON(m.boundingSphere)),{...m,boundingBox:v,boundingSphere:_}}),a._instanceInfo=t.instanceInfo,a._availableInstanceIds=t.availableInstanceIds.slice().sort((m,v)=>m-v),a._availableGeometryIds=t.availableGeometryIds.slice().sort((m,v)=>m-v),a._nextIndexStart=t.nextIndexStart,a._nextVertexStart=t.nextVertexStart,a._geometryCount=t.geometryCount,a._maxInstanceCount=t.maxInstanceCount,a._maxVertexCount=t.maxVertexCount,a._maxIndexCount=t.maxIndexCount,a._geometryInitialized=t.geometryInitialized,a._matricesTexture=c(t.matricesTexture.uuid),a._indirectTexture=c(t.indirectTexture.uuid),t.colorsTexture!==void 0&&(a._colorsTexture=c(t.colorsTexture.uuid)),t.boundingSphere!==void 0&&(a.boundingSphere=new oi().fromJSON(t.boundingSphere)),t.boundingBox!==void 0&&(a.boundingBox=new di().fromJSON(t.boundingBox));break;case"LOD":a=new qo;break;case"Line":a=new An(o(t.geometry),l(t.material));break;case"LineLoop":a=new Ko(o(t.geometry),l(t.material));break;case"LineSegments":a=new ji(o(t.geometry),l(t.material));break;case"PointCloud":case"Points":a=new xr(o(t.geometry),l(t.material));break;case"Sprite":a=new Wo(l(t.material)),t.center!==void 0&&a.center.fromArray(t.center);break;case"Group":a=new Se;break;case"Bone":a=new Ta;break;default:a=new we}if(a.uuid=t.uuid,t.name!==void 0&&(a.name=t.name),t.pivot!==void 0&&(a.pivot=new I().fromArray(t.pivot)),t.matrix!==void 0?(a.matrix.fromArray(t.matrix),t.matrixAutoUpdate!==void 0&&(a.matrixAutoUpdate=t.matrixAutoUpdate),a.matrixAutoUpdate&&(a.matrix.decompose(a.position,a.quaternion,a.scale),a.pivot!==null&&a.position.copy(a.pivot).applyMatrix4(a.matrix).sub(a.pivot))):(t.position!==void 0&&a.position.fromArray(t.position),t.rotation!==void 0&&a.rotation.fromArray(t.rotation),t.quaternion!==void 0&&a.quaternion.fromArray(t.quaternion),t.scale!==void 0&&a.scale.fromArray(t.scale)),t.matrixWorldAutoUpdate!==void 0&&(a.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate),t.up!==void 0&&a.up.fromArray(t.up),t.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),t.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=t.morphTargetInfluences.slice()),t.castShadow!==void 0&&(a.castShadow=t.castShadow),t.receiveShadow!==void 0&&(a.receiveShadow=t.receiveShadow),t.shadow&&(t.shadow.intensity!==void 0&&(a.shadow.intensity=t.shadow.intensity),t.shadow.bias!==void 0&&(a.shadow.bias=t.shadow.bias),t.shadow.normalBias!==void 0&&(a.shadow.normalBias=t.shadow.normalBias),t.shadow.radius!==void 0&&(a.shadow.radius=t.shadow.radius),t.shadow.autoUpdate!==void 0&&(a.shadow.autoUpdate=t.shadow.autoUpdate),t.shadow.blurSamples!==void 0&&(a.shadow.blurSamples=t.shadow.blurSamples),t.shadow.focus!==void 0&&(a.shadow.focus=t.shadow.focus),t.shadow.aspect!==void 0&&(a.shadow.aspect=t.shadow.aspect),t.shadow.mapSize!==void 0&&a.shadow.mapSize.fromArray(t.shadow.mapSize),t.shadow.mapType!==void 0&&(a.shadow.mapType=t.shadow.mapType),t.shadow.camera!==void 0&&(a.shadow.camera=this.parseObject(t.shadow.camera))),t.visible!==void 0&&(a.visible=t.visible),t.frustumCulled!==void 0&&(a.frustumCulled=t.frustumCulled),t.renderOrder!==void 0&&(a.renderOrder=t.renderOrder),t.static!==void 0&&(a.static=t.static),t.count!==void 0&&(a.count=t.count),t.userData!==void 0&&(a.userData=t.userData),t.layers!==void 0&&(a.layers.mask=t.layers),t.children!==void 0){let f=t.children;for(let d=0;d<f.length;d++)a.add(this.parseObject(f[d],e,i,n,s))}if(t.animations!==void 0){let f=t.animations;for(let d=0;d<f.length;d++){let p=f[d];a.animations.push(s[p])}}if(t.type==="LOD"){t.autoUpdate!==void 0&&(a.autoUpdate=t.autoUpdate),t.transition!==void 0&&(a.transition=t.transition);let f=t.levels;for(let d=0;d<f.length;d++){let p=f[d],g=a.getObjectByProperty("uuid",p.object);g!==void 0&&a.addLevel(g,p.distance,p.hysteresis)}}return a}bindSkeletons(t,e){Object.keys(e).length!==0&&t.traverse(function(i){if(i.isSkinnedMesh===!0&&i.skeleton!==void 0){let n=e[i.skeleton];n===void 0?St("ObjectLoader: No skeleton found with UUID:",i.skeleton):i.bind(n,i.bindMatrix)}})}bindLightTargets(t){t.traverse(function(e){if(e.isDirectionalLight||e.isSpotLight){let i=e.target,n=t.getObjectByProperty("uuid",i);n!==void 0?e.target=n:e.target=new we}})}},ay={UVMapping:Kl,CubeReflectionMapping:dn,CubeRefractionMapping:Kn,EquirectangularReflectionMapping:Ir,EquirectangularRefractionMapping:Pr},B0={RepeatWrapping:ln,ClampToEdgeWrapping:Fi,MirroredRepeatWrapping:ma},k0={NearestFilter:He,NearestMipmapNearestFilter:ja,NearestMipmapLinearFilter:$l,LinearFilter:Me,LinearMipmapNearestFilter:cf,LinearMipmapLinearFilter:tn},Id=new WeakMap,gu=class extends wi{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&St("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&St("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,i,n){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let s=this,a=Tn.get(`image-bitmap:${t}`);if(a!==void 0){if(s.manager.itemStart(t),a.then){a.then(c=>{Id.has(a)===!0?(n&&n(Id.get(a)),s.manager.itemError(t),s.manager.itemEnd(t)):(e&&e(c),s.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),s.manager.itemEnd(t)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(t,o).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},s.options,{colorSpaceConversion:"none"}))}).then(function(c){return Tn.add(`image-bitmap:${t}`,c),e&&e(c),s.manager.itemEnd(t),c}).catch(function(c){n&&n(c),Id.set(l,c),Tn.remove(`image-bitmap:${t}`),s.manager.itemError(t),s.manager.itemEnd(t)});Tn.add(`image-bitmap:${t}`,l),s.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Uh,Ya=class{static getContext(){return Uh===void 0&&(Uh=new(window.AudioContext||window.webkitAudioContext)),Uh}static setContext(t){Uh=t}},vu=class extends wi{constructor(t){super(t)}load(t,e,i,n){let s=this,a=new fn(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setResponseType("arraybuffer"),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(l){try{let c=l.slice(0),h=Ya.getContext(),u=t+"#decode";s.manager.itemStart(u),h.decodeAudioData(c,function(f){e(f),s.manager.itemEnd(u)}).catch(function(f){o(f),s.manager.itemEnd(u)})}catch(c){o(c)}},i,n);function o(l){n?n(l):Ot(l),s.manager.itemError(t)}}},H0=new Jt,G0=new Jt,sr=new Jt,xu=class{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new Xe,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new Xe,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(t){let e=this._cache;if(e.focus!==t.focus||e.fov!==t.fov||e.aspect!==t.aspect*this.aspect||e.near!==t.near||e.far!==t.far||e.zoom!==t.zoom||e.eyeSep!==this.eyeSep){e.focus=t.focus,e.fov=t.fov,e.aspect=t.aspect*this.aspect,e.near=t.near,e.far=t.far,e.zoom=t.zoom,e.eyeSep=this.eyeSep,sr.copy(t.projectionMatrix);let n=e.eyeSep/2,s=n*e.near/e.focus,a=e.near*Math.tan(hr*e.fov*.5)/e.zoom,o,l;G0.elements[12]=-n,H0.elements[12]=n,o=-a*e.aspect+s,l=a*e.aspect+s,sr.elements[0]=2*e.near/(l-o),sr.elements[8]=(l+o)/(l-o),this.cameraL.projectionMatrix.copy(sr),o=-a*e.aspect-s,l=a*e.aspect-s,sr.elements[0]=2*e.near/(l-o),sr.elements[8]=(l+o)/(l-o),this.cameraR.projectionMatrix.copy(sr)}this.cameraL.matrix.copy(t.matrixWorld).multiply(G0),this.cameraL.matrixWorldNeedsUpdate=!0,this.cameraR.matrix.copy(t.matrixWorld).multiply(H0),this.cameraR.matrixWorldNeedsUpdate=!0}},la=-90,ca=1,Ar=class extends we{constructor(t,e,i){super(),this.type="CubeCamera",this.renderTarget=i,this.coordinateSystem=null,this.activeMipmapLevel=0;let n=new Xe(la,ca,t,e);n.layers=this.layers,this.add(n);let s=new Xe(la,ca,t,e);s.layers=this.layers,this.add(s);let a=new Xe(la,ca,t,e);a.layers=this.layers,this.add(a);let o=new Xe(la,ca,t,e);o.layers=this.layers,this.add(o);let l=new Xe(la,ca,t,e);l.layers=this.layers,this.add(l);let c=new Xe(la,ca,t,e);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[i,n,s,a,o,l]=e;for(let c of e)this.remove(c);if(t===Hi)i.up.set(0,1,0),i.lookAt(1,0,0),n.up.set(0,1,0),n.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(t===Ns)i.up.set(0,-1,0),i.lookAt(-1,0,0),n.up.set(0,-1,0),n.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let c of e)this.add(c),c.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:i,activeMipmapLevel:n}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let g=i.texture.mipmapsAutoUpdate;i.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(i,0,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,s),t.setRenderTarget(i,1,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(i,2,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(i,3,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),t.setRenderTarget(i,4,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),i.texture.mipmapsAutoUpdate=g,t.setRenderTarget(i,5,n),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=p,i.texture.needsPMREMUpdate=!0}},Hl=class extends Xe{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},Gl=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=oy.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function oy(){this._document.hidden===!1&&this.reset()}var rr=new I,Pd=new ai,ly=new I,ar=new I,or=new I,_u=class extends we{constructor(){super(),this.type="AudioListener",this.context=Ya.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._timer=new Gl}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(t){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=t,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}updateMatrixWorld(t){super.updateMatrixWorld(t),this._timer.update();let e=this.context.listener;if(this.timeDelta=this._timer.getDelta(),this.matrixWorld.decompose(rr,Pd,ly),ar.set(0,0,-1).applyQuaternion(Pd),or.set(0,1,0).applyQuaternion(Pd),e.positionX){let i=this.context.currentTime+this.timeDelta;e.positionX.linearRampToValueAtTime(rr.x,i),e.positionY.linearRampToValueAtTime(rr.y,i),e.positionZ.linearRampToValueAtTime(rr.z,i),e.forwardX.linearRampToValueAtTime(ar.x,i),e.forwardY.linearRampToValueAtTime(ar.y,i),e.forwardZ.linearRampToValueAtTime(ar.z,i),e.upX.linearRampToValueAtTime(or.x,i),e.upY.linearRampToValueAtTime(or.y,i),e.upZ.linearRampToValueAtTime(or.z,i)}else e.setPosition(rr.x,rr.y,rr.z),e.setOrientation(ar.x,ar.y,ar.z,or.x,or.y,or.z)}},Vl=class extends we{constructor(t){super(),this.type="Audio",this.listener=t,this.context=t.context,this.gain=this.context.createGain(),this.gain.connect(t.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(t){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=t,this.connect(),this}setMediaElementSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(t),this.connect(),this}setMediaStreamSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(t),this.connect(),this}setBuffer(t){return this.buffer=t,this.sourceType="buffer",this.autoplay&&this.play(),this}play(t=0){if(this.isPlaying===!0){St("Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){St("Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+t;let e=this.context.createBufferSource();return e.buffer=this.buffer,e.loop=this.loop,e.loopStart=this.loopStart,e.loopEnd=this.loopEnd,e.onended=this.onEnded.bind(this),e.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=e,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){St("Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(t=0){if(this.hasPlaybackControl===!1){St("Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+t),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].connect(this.filters[t]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].disconnect(this.filters[t]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(t){return t||(t=[]),this._connected===!0?(this.disconnect(),this.filters=t.slice(),this.connect()):this.filters=t.slice(),this}setDetune(t){return this.detune=t,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(t){return this.setFilters(t?[t]:[])}setPlaybackRate(t){if(this.hasPlaybackControl===!1){St("Audio: this Audio has no playback control.");return}return this.playbackRate=t,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(St("Audio: this Audio has no playback control."),!1):this.loop}setLoop(t){if(this.hasPlaybackControl===!1){St("Audio: this Audio has no playback control.");return}return this.loop=t,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(t){return this.loopStart=t,this}setLoopEnd(t){return this.loopEnd=t,this}getVolume(){return this.gain.gain.value}setVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}copy(t,e){return super.copy(t,e),t.sourceType!=="buffer"?(St("Audio: Audio source type cannot be copied."),this):(this.autoplay=t.autoplay,this.buffer=t.buffer,this.detune=t.detune,this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this.offset=t.offset,this.duration=t.duration,this.playbackRate=t.playbackRate,this.hasPlaybackControl=t.hasPlaybackControl,this.sourceType=t.sourceType,this.filters=t.filters.slice(),this)}clone(t){return new this.constructor(this.listener).copy(this,t)}},lr=new I,V0=new ai,cy=new I,cr=new I,yu=class extends Vl{constructor(t){super(t),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){return super.connect(),this.panner.connect(this.gain),this}disconnect(){return super.disconnect(),this.panner.disconnect(this.gain),this}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(t){return this.panner.refDistance=t,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(t){return this.panner.rolloffFactor=t,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(t){return this.panner.distanceModel=t,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(t){return this.panner.maxDistance=t,this}setDirectionalCone(t,e,i){return this.panner.coneInnerAngle=t,this.panner.coneOuterAngle=e,this.panner.coneOuterGain=i,this}updateMatrixWorld(t){if(super.updateMatrixWorld(t),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(lr,V0,cy),cr.set(0,0,1).applyQuaternion(V0);let e=this.panner;if(e.positionX){let i=this.context.currentTime+this.listener.timeDelta;e.positionX.linearRampToValueAtTime(lr.x,i),e.positionY.linearRampToValueAtTime(lr.y,i),e.positionZ.linearRampToValueAtTime(lr.z,i),e.orientationX.linearRampToValueAtTime(cr.x,i),e.orientationY.linearRampToValueAtTime(cr.y,i),e.orientationZ.linearRampToValueAtTime(cr.z,i)}else e.setPosition(lr.x,lr.y,lr.z),e.setOrientation(cr.x,cr.y,cr.z)}},Su=class{constructor(t,e=2048){this.analyser=t.context.createAnalyser(),this.analyser.fftSize=e,this.data=new Uint8Array(this.analyser.frequencyBinCount),t.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let t=0,e=this.getFrequencyData();for(let i=0;i<e.length;i++)t+=e[i];return t/e.length}},Wl=class{constructor(t,e,i){this.binding=t,this.valueSize=i;let n,s,a;switch(e){case"quaternion":n=this._slerp,s=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(i*6),this._workIndex=5;break;case"string":case"bool":n=this._select,s=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(i*5);break;default:n=this._lerp,s=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(i*5)}this._mixBufferRegion=n,this._mixBufferRegionAdditive=s,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let i=this.buffer,n=this.valueSize,s=t*n+n,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==n;++o)i[s+o]=i[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(i,s,0,o,n)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,i=this.valueSize,n=i*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,n,0,t,i),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,i=this.buffer,n=t*e+e,s=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,s<1){let l=e*this._origIndex;this._mixBufferRegion(i,n,l,1-s,e)}a>0&&this._mixBufferRegionAdditive(i,n,this._addIndex*e,1,e);for(let l=e,c=e+e;l!==c;++l)if(i[l]!==i[l+e]){o.setValue(i,n);break}}saveOriginalState(){let t=this.binding,e=this.buffer,i=this.valueSize,n=i*this._origIndex;t.getValue(e,n);for(let s=i,a=n;s!==a;++s)e[s]=e[n+s%i];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let i=t;i<e;i++)this.buffer[i]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let i=0;i<this.valueSize;i++)this.buffer[e+i]=this.buffer[t+i]}_select(t,e,i,n,s){if(n>=.5)for(let a=0;a!==s;++a)t[e+a]=t[i+a]}_slerp(t,e,i,n){ai.slerpFlat(t,e,t,e,t,i,n)}_slerpAdditive(t,e,i,n,s){let a=this._workIndex*s;ai.multiplyQuaternionsFlat(t,a,t,e,t,i),ai.slerpFlat(t,e,t,e,t,a,n)}_lerp(t,e,i,n,s){let a=1-n;for(let o=0;o!==s;++o){let l=e+o;t[l]=t[l]*a+t[i+o]*n}}_lerpAdditive(t,e,i,n,s){for(let a=0;a!==s;++a){let o=e+a;t[o]=t[o]+t[i+a]*n}}},Np="\\[\\]\\.:\\/",hy=new RegExp("["+Np+"]","g"),Up="[^"+Np+"]",uy="[^"+Np.replace("\\.","")+"]",fy=/((?:WC+[\/:])*)/.source.replace("WC",Up),dy=/(WCOD+)?/.source.replace("WCOD",uy),py=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Up),my=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Up),gy=new RegExp("^"+fy+dy+py+my+"$"),vy=["material","materials","bones","map"],Fh=["__proto__","constructor","prototype"],qd=class{constructor(t,e,i){let n=i||Ue.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,n)}getValue(t,e){this.bind();let i=this._targetGroup.nCachedObjects_,n=this._bindings[i];n!==void 0&&n.getValue(t,e)}setValue(t,e){let i=this._bindings;for(let n=this._targetGroup.nCachedObjects_,s=i.length;n!==s;++n)i[n].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,i=t.length;e!==i;++e)t[e].unbind()}},Ue=class r{constructor(t,e,i){this.path=e,this.parsedPath=i||r.parseTrackName(e),this.node=r.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,i){return t&&t.isAnimationObjectGroup?new r.Composite(t,e,i):new r(t,e,i)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(hy,"")}static parseTrackName(t){let e=gy.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let i={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},n=i.nodeName&&i.nodeName.lastIndexOf(".");if(n!==void 0&&n!==-1){let s=i.nodeName.substring(n+1);vy.indexOf(s)!==-1&&(i.nodeName=i.nodeName.substring(0,n),i.objectName=s)}if(i.propertyName===null||i.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return i}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let i=t.skeleton.getBoneByName(e);if(i!==void 0)return i}if(t.children){let i=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===e||o.uuid===e)return o;let l=i(o.children);if(l)return l}return null},n=i(t.children);if(n)return n}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)t[e++]=i[n]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let i=this.resolvedProperty;for(let n=0,s=i.length;n!==s;++n)i[n]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,i=e.objectName,n=e.propertyName,s=e.propertyIndex;if(t||(t=r.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){St("PropertyBinding: No target node found for track: "+this.path+".");return}if(Fh.includes(i)||Fh.includes(e.objectIndex)||Fh.includes(n)||Fh.includes(s)){Ot("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(i){let c=e.objectIndex;switch(i){case"materials":if(!t.material){Ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===c){c=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[i]===void 0){Ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[i]}if(c!==void 0){if(t[c]===void 0){Ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[c]}}let a=t[n];if(a===void 0){let c=e.nodeName;Ot("PropertyBinding: Trying to update property for track: "+c+"."+n+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(n==="morphTargetInfluences"){if(!t.geometry){Ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[s]!==void 0&&(s=t.morphTargetDictionary[s])}if(a[s]===void 0){Ot("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=n;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ue.Composite=qd;Ue.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ue.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ue.prototype.GetterByBindingType=[Ue.prototype._getValue_direct,Ue.prototype._getValue_array,Ue.prototype._getValue_arrayElement,Ue.prototype._getValue_toArray];Ue.prototype.SetterByBindingTypeAndVersioning=[[Ue.prototype._setValue_direct,Ue.prototype._setValue_direct_setNeedsUpdate,Ue.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_array,Ue.prototype._setValue_array_setNeedsUpdate,Ue.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_arrayElement,Ue.prototype._setValue_arrayElement_setNeedsUpdate,Ue.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ue.prototype._setValue_fromArray,Ue.prototype._setValue_fromArray_setNeedsUpdate,Ue.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Mu=class{constructor(){this.isAnimationObjectGroup=!0,this.uuid=pn(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;let t={};this._indicesByUUID=t;for(let i=0,n=arguments.length;i!==n;++i)t[arguments[i].uuid]=i;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};let e=this;this.stats={objects:{get total(){return e._objects.length},get inUse(){return this.total-e.nCachedObjects_}},get bindingsPerObject(){return e._bindings.length}}}add(){let t=this._objects,e=this._indicesByUUID,i=this._paths,n=this._parsedPaths,s=this._bindings,a=s.length,o,l=t.length,c=this.nCachedObjects_;for(let h=0,u=arguments.length;h!==u;++h){let f=arguments[h],d=f.uuid,p=e[d];if(p===void 0){p=l++,e[d]=p,t.push(f);for(let g=0,m=a;g!==m;++g)s[g].push(new Ue(f,i[g],n[g]))}else if(p<c){o=t[p];let g=--c,m=t[g];e[m.uuid]=p,t[p]=m,e[d]=g,t[g]=f;for(let v=0,_=a;v!==_;++v){let S=s[v],y=S[g],b=S[p];S[p]=y,b===void 0&&(b=new Ue(f,i[v],n[v])),S[g]=b}}else t[p]!==o&&Ot("AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=c}remove(){let t=this._objects,e=this._indicesByUUID,i=this._bindings,n=i.length,s=this.nCachedObjects_;for(let a=0,o=arguments.length;a!==o;++a){let l=arguments[a],c=l.uuid,h=e[c];if(h!==void 0&&h>=s){let u=s++,f=t[u];e[f.uuid]=h,t[h]=f,e[c]=u,t[u]=l;for(let d=0,p=n;d!==p;++d){let g=i[d],m=g[u],v=g[h];g[h]=m,g[u]=v}}}this.nCachedObjects_=s}uncache(){let t=this._objects,e=this._indicesByUUID,i=this._bindings,n=i.length,s=this.nCachedObjects_,a=t.length;for(let o=0,l=arguments.length;o!==l;++o){let c=arguments[o],h=c.uuid,u=e[h];if(u!==void 0)if(delete e[h],u<s){let f=--s,d=t[f],p=--a,g=t[p];u!==f&&(e[d.uuid]=u),t[u]=d,f!==p&&(e[g.uuid]=f),t[f]=g,t.pop();for(let m=0,v=n;m!==v;++m){let _=i[m],S=_[f],y=_[p];_[u]=S,_[f]=y,_.pop()}}else{let f=--a,d=t[f];u!==f&&(e[d.uuid]=u),t[u]=d,t.pop();for(let p=0,g=n;p!==g;++p){let m=i[p];m[u]=m[f],m.pop()}}}this.nCachedObjects_=s}subscribe_(t,e){let i=this._bindingsIndicesByPath,n=i[t],s=this._bindings;if(n!==void 0)return s[n];let a=this._paths,o=this._parsedPaths,l=this._objects,c=l.length,h=this.nCachedObjects_,u=new Array(c);n=s.length,i[t]=n,a.push(t),o.push(e),s.push(u);for(let f=h,d=l.length;f!==d;++f){let p=l[f];u[f]=new Ue(p,t,e)}return u}unsubscribe_(t){let e=this._bindingsIndicesByPath,i=e[t];if(i!==void 0){let n=this._paths,s=this._parsedPaths,a=this._bindings,o=a.length-1,l=a[o],c=n[o];e[c]=i,a[i]=l,a.pop(),s[i]=s[o],s.pop(),n[i]=n[o],n.pop()}}},ql=class{constructor(t,e,i=null,n=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=i,this.blendMode=n;let s=e.tracks,a=s.length,o=new Array(a),l={endingStart:Ps,endingEnd:Ps};for(let c=0;c!==a;++c){let h=s[c].createInterpolant(null);o[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=gp,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,i=!1){if(t.fadeOut(e),this.fadeIn(e),i===!0){let n=this._clip.duration,s=t._clip.duration,a=s/n,o=n/s;t._restoreTimeScale=t.timeScale,this._restoreTimeScale=this.timeScale,t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,i=!1){return t.crossFadeFrom(this,e,i)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,i){let n=this._mixer,s=n.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=n._lendControlInterpolant(),this._timeScaleInterpolant=o);let l=o.parameterPositions,c=o.sampleValues;return l[0]=s,l[1]=s+i,c[0]=t/a,c[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,i,n){if(!this.enabled){this._updateWeight(t);return}let s=this._startTime;if(s!==null){let l=(t-s)*i;l<0||i===0?e=0:(this._startTime=null,e=i*l)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case gf:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulateAdditive(o);break;case Lc:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(a),c[h].accumulate(n,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let i=this._weightInterpolant;if(i!==null){let n=i.evaluate(t)[0];e*=n,t>i.parameterPositions[1]&&(this.stopFading(),n===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let i=this._timeScaleInterpolant;if(i!==null){let n=i.evaluate(t)[0];e*=n,t>i.parameterPositions[1]&&(e===0?this.paused=!0:(this._restoreTimeScale!==null&&(e=this._restoreTimeScale),this.timeScale=e),this.stopWarping())}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,i=this.loop,n=this.time+t,s=this._loopCount,a=i===vp;if(t===0)return s===-1?n:a&&(s&1)===1?e-n:n;if(i===mp){s===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(n>=e)n=e;else if(n<0)n=0;else{this.time=n;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=n,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(s===-1&&(t>=0?(s=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),n>=e||n<0){let o=Math.floor(n/e);n-=e*o,s+=Math.abs(o);let l=this.repetitions-s;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,n=t>0?e:0,this.time=n,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(l===1){let c=t<0;this._setEndings(c,!c,a)}else this._setEndings(!1,!1,a);this._loopCount=s,this.time=n,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=s,this.time=n;if(a&&(s&1)===1)return e-n}return n}_setEndings(t,e,i){let n=this._interpolantSettings,s=n.endingStart,a=n.endingEnd;if(i?(n.endingStart=Ls,n.endingEnd=Ls):(t?n.endingStart=this.zeroSlopeAtStart?Ls:Ps:n.endingStart=va,e?n.endingEnd=this.zeroSlopeAtEnd?Ls:Ps:n.endingEnd=va),n.endingStart!==s||n.endingEnd!==a){let o=this._interpolants;for(let l=0,c=o.length;l!==c;++l)o[l]._cachedIndex=0}}_scheduleFading(t,e,i){let n=this._mixer,s=n.time,a=this._weightInterpolant;a===null&&(a=n._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,l=a.sampleValues;return o[0]=s,l[0]=e,o[1]=s+t,l[1]=i,this}},xy=new Float32Array(1),bu=class extends Gi{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(t,e){let i=t._localRoot||this._root,n=t._clip.tracks,s=n.length,a=t._propertyBindings,o=t._interpolants,l=i.uuid,c=this._bindingsByRootAndName,h=c.get(l);h===void 0&&(h=new Map,c.set(l,h));for(let u=0;u!==s;++u){let f=n[u],d=f.name,p=h.get(d);if(p!==void 0)++p.referenceCount,a[u]=p;else{if(p=a[u],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,d));continue}let g=e&&e._propertyBindings[u].binding.parsedPath;p=new Wl(Ue.create(i,d,g),f.ValueTypeName,f.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,d),a[u]=p}o[u].resultBuffer=p.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let i=(t._localRoot||this._root).uuid,n=t._clip.uuid,s=this._actionsByClip.get(n);this._bindAction(t,s&&s.knownActions[0]),this._addInactiveAction(t,n,i)}let e=t._propertyBindings;for(let i=0,n=e.length;i!==n;++i){let s=e[i];s.useCount++===0&&(this._lendBinding(s),s.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let i=0,n=e.length;i!==n;++i){let s=e[i];--s.useCount===0&&(s.restoreOriginalState(),this._takeBackBinding(s))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip=new Map,this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName=new Map,this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,i){let n=this._actions,s=this._actionsByClip,a=s.get(e);if(a===void 0)a={knownActions:[t],actionByRoot:new Map},t._byClipCacheIndex=0,s.set(e,a);else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=n.length,n.push(t),a.actionByRoot.set(i,t)}_removeInactiveAction(t){let e=this._actions,i=e[e.length-1],n=t._cacheIndex;i._cacheIndex=n,e[n]=i,e.pop(),t._cacheIndex=null;let s=t._clip.uuid,a=this._actionsByClip,o=a.get(s),l=o.knownActions,c=l[l.length-1],h=t._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),t._byClipCacheIndex=null;let u=o.actionByRoot,f=(t._localRoot||this._root).uuid;u.delete(f),l.length===0&&a.delete(s),this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let i=0,n=e.length;i!==n;++i){let s=e[i];--s.referenceCount===0&&this._removeInactiveBinding(s)}}_lendAction(t){let e=this._actions,i=t._cacheIndex,n=this._nActiveActions++,s=e[n];t._cacheIndex=n,e[n]=t,s._cacheIndex=i,e[i]=s}_takeBackAction(t){let e=this._actions,i=t._cacheIndex,n=--this._nActiveActions,s=e[n];t._cacheIndex=n,e[n]=t,s._cacheIndex=i,e[i]=s}_addInactiveBinding(t,e,i){let n=this._bindingsByRootAndName,s=this._bindings,a=n.get(e);a===void 0&&(a=new Map,n.set(e,a)),a.set(i,t),t._cacheIndex=s.length,s.push(t)}_removeInactiveBinding(t){let e=this._bindings,i=t.binding,n=i.rootNode.uuid,s=i.path,a=this._bindingsByRootAndName,o=a.get(n),l=e[e.length-1],c=t._cacheIndex;l._cacheIndex=c,e[c]=l,e.pop(),o.delete(s),o.size===0&&a.delete(n)}_lendBinding(t){let e=this._bindings,i=t._cacheIndex,n=this._nActiveBindings++,s=e[n];t._cacheIndex=n,e[n]=t,s._cacheIndex=i,e[i]=s}_takeBackBinding(t){let e=this._bindings,i=t._cacheIndex,n=--this._nActiveBindings,s=e[n];t._cacheIndex=n,e[n]=t,s._cacheIndex=i,e[i]=s}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,i=t[e];return i===void 0&&(i=new Ha(new Float32Array(2),new Float32Array(2),1,xy),i.__cacheIndex=e,t[e]=i),i}_takeBackControlInterpolant(t){let e=this._controlInterpolants,i=t.__cacheIndex,n=--this._nActiveControlInterpolants,s=e[n];t.__cacheIndex=n,e[n]=t,s.__cacheIndex=i,e[i]=s}clipAction(t,e,i){let n=e||this._root,s=n.uuid,a=typeof t=="string"?Gs.findByName(n,t):t,o=a!==null?a.uuid:t,l=this._actionsByClip.get(o),c=null;if(i===void 0&&(a!==null?i=a.blendMode:i=Lc),l!==void 0){let u=l.actionByRoot.get(s);if(u!==void 0&&u.blendMode===i)return u;c=l.knownActions[0],a===null&&(a=c._clip)}if(a===null)return null;let h=new ql(this,a,e,i);return this._bindAction(h,c),this._addInactiveAction(h,o,s),h}existingAction(t,e){let i=e||this._root,n=i.uuid,s=typeof t=="string"?Gs.findByName(i,t):t,a=s?s.uuid:t,o=this._actionsByClip.get(a);return o!==void 0&&o.actionByRoot.get(n)||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let i=e-1;i>=0;--i)t[i].stop();return this}update(t){t*=this.timeScale;let e=this._actions,i=this._nActiveActions,n=this.time+=t,s=Math.sign(t),a=this._accuIndex^=1;for(let c=0;c!==i;++c)e[c]._update(n,t,s,a);let o=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)o[c].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0,this._actions[e]._loopCount=-1;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,i=t.uuid,n=this._actionsByClip,s=n.get(i);if(s!==void 0){let a=s.knownActions;for(let o=0,l=a.length;o!==l;++o){let c=a[o];this._deactivateAction(c);let h=c._cacheIndex,u=e[e.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,e[h]=u,e.pop(),this._removeInactiveBindingsForAction(c)}n.delete(i)}}uncacheRoot(t){let e=t.uuid,i=this._actionsByClip;for(let a of i.values()){let o=a.actionByRoot.get(e);o!==void 0&&(this._deactivateAction(o),this._removeInactiveAction(o))}let n=this._bindingsByRootAndName,s=n.get(e);if(s!==void 0)for(let a of s.values())a.restoreOriginalState(),this._removeInactiveBinding(a)}uncacheAction(t,e){let i=this.existingAction(t,e);i!==null&&(this._deactivateAction(i),this._removeInactiveAction(i))}},wu=class extends Sa{constructor(t=1,e=1,i=1,n={}){super(t,e,n),this.isRenderTarget3D=!0,this.depth=i;for(let s=0;s<this.textures.length;s++){let a=new pr(null,t,e,i);a.isRenderTargetTexture=!0,a.renderTarget=this,this.textures[s]=a}this._setTextureOptions(n)}},Tu=class r{constructor(t){this.value=t}clone(){return new r(this.value.clone===void 0?this.value:this.value.clone())}},_y=0,Eu=class extends Gi{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:_y++}),this.name="",this.usage=Dc,this.uniforms=[]}add(t){return this.uniforms.push(t),this}remove(t){let e=this.uniforms.indexOf(t);return e!==-1&&this.uniforms.splice(e,1),this}setName(t){return this.name=t,this}setUsage(t){return this.usage=t,this}dispose(){this.dispatchEvent({type:"dispose"})}copy(t){this.name=t.name,this.usage=t.usage;let e=t.uniforms;this.uniforms.length=0;for(let i=0,n=e.length;i<n;i++){let s=e[i];Array.isArray(s)?this.uniforms.push(s.map(a=>a.clone())):this.uniforms.push(s.clone())}return this}clone(){return new this.constructor().copy(this)}},Au=class{constructor(t,e,i,n,s,a=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=t,this.type=e,this.itemSize=i,this.elementSize=n,this.count=s,this.normalized=a,this.version=0}set needsUpdate(t){t===!0&&this.version++}setBuffer(t){return this.buffer=t,this}setType(t,e){return this.type=t,this.elementSize=e,this}setItemSize(t){return this.itemSize=t,this}setCount(t){return this.count=t,this}},W0=new Jt,Za=class{constructor(t,e,i=0,n=1/0){this.ray=new hs(t,e),this.near=i,this.far=n,this.camera=null,this.layers=new mr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):Ot("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return W0.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(W0),this}intersectObject(t,e=!0,i=[]){return Xd(t,this,i,e),i.sort(q0),i}intersectObjects(t,e=!0,i=[]){for(let n=0,s=t.length;n<s;n++)Xd(t[n],this,i,e);return i.sort(q0),i}};function q0(r,t){return r.distance-t.distance}function Xd(r,t,e,i){let n=!0;if(r.layers.test(t.layers)&&r.raycast(t,e)===!1&&(n=!1),n===!0&&i===!0){let s=r.children;for(let a=0,o=s.length;a<o;a++)Xd(s[a],t,e,!0)}}var Ru=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,St("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=performance.now();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}},Cu=class{constructor(t=1,e=0,i=0){this.radius=t,this.phi=e,this.theta=i}set(t,e,i){return this.radius=t,this.phi=e,this.theta=i,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=Qt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+e*e+i*i),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,i),this.phi=Math.acos(Qt(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},Iu=class{constructor(t=1,e=0,i=0){this.radius=t,this.theta=e,this.y=i}set(t,e,i){return this.radius=t,this.theta=e,this.y=i,this}copy(t){return this.radius=t.radius,this.theta=t.theta,this.y=t.y,this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,i){return this.radius=Math.sqrt(t*t+i*i),this.theta=Math.atan2(t,i),this.y=e,this}clone(){return new this.constructor().copy(this)}},kp=class kp{constructor(t,e,i,n){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,i,n)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let i=0;i<4;i++)this.elements[i]=t[i+e];return this}set(t,e,i,n){let s=this.elements;return s[0]=t,s[2]=e,s[1]=i,s[3]=n,this}};kp.prototype.isMatrix2=!0;var Pu=kp,X0=new J,Xl=class{constructor(t=new J(1/0,1/0),e=new J(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,i=t.length;e<i;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let i=X0.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(i),this.max.copy(t).add(i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,X0).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Y0=new I,Oh=new I,ha=new I,ua=new I,Ld=new I,yy=new I,Sy=new I,Lu=class{constructor(t=new I,e=new I){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){Y0.subVectors(t,this.start),Oh.subVectors(this.end,this.start);let i=Oh.dot(Oh);if(i===0)return 0;let s=Oh.dot(Y0)/i;return e&&(s=Qt(s,0,1)),s}closestPointToPoint(t,e,i){let n=this.closestPointToPointParameter(t,e);return this.delta(i).multiplyScalar(n).add(this.start)}distanceSqToLine3(t,e=yy,i=Sy){let n=10000000000000001e-32,s,a,o=this.start,l=t.start,c=this.end,h=t.end;ha.subVectors(c,o),ua.subVectors(h,l),Ld.subVectors(o,l);let u=ha.dot(ha),f=ua.dot(ua),d=ua.dot(Ld);if(u<=n&&f<=n)return e.copy(o),i.copy(l),e.distanceToSquared(i);if(u<=n)s=0,a=d/f,a=Qt(a,0,1);else{let p=ha.dot(Ld);if(f<=n)a=0,s=Qt(-p/u,0,1);else{let g=ha.dot(ua),m=u*f-g*g;m!==0?s=Qt((g*d-p*f)/m,0,1):s=0,a=(g*s+d)/f,a<0?(a=0,s=Qt(-p/u,0,1)):a>1&&(a=1,s=Qt((g-p)/u,0,1))}}return e.copy(o).addScaledVector(ha,s),i.copy(l).addScaledVector(ua,a),e.distanceToSquared(i)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},Z0=new I,Du=class extends we{constructor(t,e){super(),this.light=t,this.matrixAutoUpdate=!1,this.color=e,this.type="SpotLightHelper";let i=new Yt,n=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let a=0,o=1,l=32;a<l;a++,o++){let c=a/l*Math.PI*2,h=o/l*Math.PI*2;n.push(Math.cos(c),Math.sin(c),1,Math.cos(h),Math.sin(h),1)}i.setAttribute("position",new wt(n,3));let s=new _i({fog:!1,toneMapped:!1});this.cone=new ji(i,s),this.add(this.cone),this.update()}dispose(){super.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorldNeedsUpdate=!0;let t=this.light.distance?this.light.distance:1e3,e=t*Math.tan(this.light.angle);this.cone.scale.set(e,e,t),Z0.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(Z0),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}},Is=new I,zh=new Jt,Dd=new Jt,Nu=class extends ji{constructor(t){let e=hv(t),i=new Yt,n=[],s=[];for(let c=0;c<e.length;c++){let h=e[c];h.parent&&h.parent.isBone&&(n.push(0,0,0),n.push(0,0,0),s.push(0,0,0),s.push(0,0,0))}i.setAttribute("position",new wt(n,3)),i.setAttribute("color",new wt(s,3));let a=new _i({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(i,a),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=t,this.bones=e,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1;let o=new lt(255),l=new lt(65280);this.setColors(o,l)}updateMatrixWorld(t){let e=this.bones,i=this.geometry,n=i.getAttribute("position");Dd.copy(this.root.matrixWorld).invert();for(let s=0,a=0;s<e.length;s++){let o=e[s];o.parent&&o.parent.isBone&&(zh.multiplyMatrices(Dd,o.matrixWorld),Is.setFromMatrixPosition(zh),n.setXYZ(a,Is.x,Is.y,Is.z),zh.multiplyMatrices(Dd,o.parent.matrixWorld),Is.setFromMatrixPosition(zh),n.setXYZ(a+1,Is.x,Is.y,Is.z),a+=2)}i.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(t)}setColors(t,e){let n=this.geometry.getAttribute("color");for(let s=0;s<n.count;s+=2)n.setXYZ(s,t.r,t.g,t.b),n.setXYZ(s+1,e.r,e.g,e.b);return n.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function hv(r){let t=[];r.isBone===!0&&t.push(r);for(let e=0;e<r.children.length;e++)t.push(...hv(r.children[e]));return t}var Uu=class extends fe{constructor(t,e,i){let n=new In(e,4,2),s=new un({wireframe:!0,fog:!1,toneMapped:!1});super(n,s),this.light=t,this.color=i,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}},My=new I,K0=new lt,$0=new lt,Fu=class extends we{constructor(t,e,i){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=i,this.type="HemisphereLightHelper";let n=new Oa(e);n.rotateY(Math.PI*.5),this.material=new un({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);let s=n.getAttribute("position"),a=new Float32Array(s.count*3);n.setAttribute("color",new ve(a,3)),this.add(new fe(n,this.material)),this.update()}dispose(){super.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){let t=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{let e=t.geometry.getAttribute("color");K0.copy(this.light.color),$0.copy(this.light.groundColor);for(let i=0,n=e.count;i<n;i++){let s=i<n/2?K0:$0;e.setXYZ(i,s.r,s.g,s.b)}e.needsUpdate=!0}this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),t.lookAt(My.setFromMatrixPosition(this.light.matrixWorld).negate())}},Ou=class extends ji{constructor(t=10,e=10,i=4473924,n=8947848){i=new lt(i),n=new lt(n);let s=e/2,a=t/e,o=t/2,l=[],c=[];for(let f=0,d=0,p=-o;f<=e;f++,p+=a){l.push(-o,0,p,o,0,p),l.push(p,0,-o,p,0,o);let g=f===s?i:n;g.toArray(c,d),d+=3,g.toArray(c,d),d+=3,g.toArray(c,d),d+=3,g.toArray(c,d),d+=3}let h=new Yt;h.setAttribute("position",new wt(l,3)),h.setAttribute("color",new wt(c,3));let u=new _i({vertexColors:!0,toneMapped:!1});super(h,u),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},zu=class extends ji{constructor(t=10,e=16,i=8,n=64,s=4473924,a=8947848){s=new lt(s),a=new lt(a);let o=[],l=[];if(e>1)for(let u=0;u<e;u++){let f=u/e*(Math.PI*2),d=Math.sin(f)*t,p=Math.cos(f)*t;o.push(0,0,0),o.push(d,0,p);let g=u&1?s:a;l.push(g.r,g.g,g.b),l.push(g.r,g.g,g.b)}for(let u=0;u<i;u++){let f=u&1?s:a,d=t-t/i*u;for(let p=0;p<n;p++){let g=p/n*(Math.PI*2),m=Math.sin(g)*d,v=Math.cos(g)*d;o.push(m,0,v),l.push(f.r,f.g,f.b),g=(p+1)/n*(Math.PI*2),m=Math.sin(g)*d,v=Math.cos(g)*d,o.push(m,0,v),l.push(f.r,f.g,f.b)}}let c=new Yt;c.setAttribute("position",new wt(o,3)),c.setAttribute("color",new wt(l,3));let h=new _i({vertexColors:!0,toneMapped:!1});super(c,h),this.type="PolarGridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},J0=new I,Bh=new I,j0=new I,Bu=class extends we{constructor(t,e,i){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=i,this.type="DirectionalLightHelper",e===void 0&&(e=1);let n=new Yt;n.setAttribute("position",new wt([-e,e,0,e,e,0,e,-e,0,-e,-e,0,-e,e,0],3));let s=new _i({fog:!1,toneMapped:!1});this.lightPlane=new An(n,s),this.add(this.lightPlane),n=new Yt,n.setAttribute("position",new wt([0,0,0,0,0,1],3)),this.targetLine=new An(n,s),this.add(this.targetLine),this.update()}dispose(){super.dispose(),this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),J0.setFromMatrixPosition(this.light.matrixWorld),Bh.setFromMatrixPosition(this.light.target.matrixWorld),j0.subVectors(Bh,J0),this.lightPlane.lookAt(Bh),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(Bh),this.targetLine.scale.z=j0.length()}},kh=new I,je=new Ln,ku=class extends ji{constructor(t){let e=new Yt,i=new _i({color:16777215,vertexColors:!0,toneMapped:!1}),n=[],s=[],a={};o("n1","n2"),o("n2","n4"),o("n4","n3"),o("n3","n1"),o("f1","f2"),o("f2","f4"),o("f4","f3"),o("f3","f1"),o("n1","f1"),o("n2","f2"),o("n3","f3"),o("n4","f4"),o("p","n1"),o("p","n2"),o("p","n3"),o("p","n4"),o("u1","u2"),o("u2","u3"),o("u3","u1"),o("c","t"),o("p","c"),o("cn1","cn2"),o("cn3","cn4"),o("cf1","cf2"),o("cf3","cf4");function o(p,g){l(p),l(g)}function l(p){n.push(0,0,0),s.push(0,0,0),a[p]===void 0&&(a[p]=[]),a[p].push(n.length/3-1)}e.setAttribute("position",new wt(n,3)),e.setAttribute("color",new wt(s,3)),super(e,i),this.type="CameraHelper",this.camera=t,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=a,this.update();let c=new lt(16755200),h=new lt(16711680),u=new lt(43775),f=new lt(16777215),d=new lt(3355443);this.setColors(c,h,u,f,d)}setColors(t,e,i,n,s){let o=this.geometry.getAttribute("color");return o.setXYZ(0,t.r,t.g,t.b),o.setXYZ(1,t.r,t.g,t.b),o.setXYZ(2,t.r,t.g,t.b),o.setXYZ(3,t.r,t.g,t.b),o.setXYZ(4,t.r,t.g,t.b),o.setXYZ(5,t.r,t.g,t.b),o.setXYZ(6,t.r,t.g,t.b),o.setXYZ(7,t.r,t.g,t.b),o.setXYZ(8,t.r,t.g,t.b),o.setXYZ(9,t.r,t.g,t.b),o.setXYZ(10,t.r,t.g,t.b),o.setXYZ(11,t.r,t.g,t.b),o.setXYZ(12,t.r,t.g,t.b),o.setXYZ(13,t.r,t.g,t.b),o.setXYZ(14,t.r,t.g,t.b),o.setXYZ(15,t.r,t.g,t.b),o.setXYZ(16,t.r,t.g,t.b),o.setXYZ(17,t.r,t.g,t.b),o.setXYZ(18,t.r,t.g,t.b),o.setXYZ(19,t.r,t.g,t.b),o.setXYZ(20,t.r,t.g,t.b),o.setXYZ(21,t.r,t.g,t.b),o.setXYZ(22,t.r,t.g,t.b),o.setXYZ(23,t.r,t.g,t.b),o.setXYZ(24,e.r,e.g,e.b),o.setXYZ(25,e.r,e.g,e.b),o.setXYZ(26,e.r,e.g,e.b),o.setXYZ(27,e.r,e.g,e.b),o.setXYZ(28,e.r,e.g,e.b),o.setXYZ(29,e.r,e.g,e.b),o.setXYZ(30,e.r,e.g,e.b),o.setXYZ(31,e.r,e.g,e.b),o.setXYZ(32,i.r,i.g,i.b),o.setXYZ(33,i.r,i.g,i.b),o.setXYZ(34,i.r,i.g,i.b),o.setXYZ(35,i.r,i.g,i.b),o.setXYZ(36,i.r,i.g,i.b),o.setXYZ(37,i.r,i.g,i.b),o.setXYZ(38,n.r,n.g,n.b),o.setXYZ(39,n.r,n.g,n.b),o.setXYZ(40,s.r,s.g,s.b),o.setXYZ(41,s.r,s.g,s.b),o.setXYZ(42,s.r,s.g,s.b),o.setXYZ(43,s.r,s.g,s.b),o.setXYZ(44,s.r,s.g,s.b),o.setXYZ(45,s.r,s.g,s.b),o.setXYZ(46,s.r,s.g,s.b),o.setXYZ(47,s.r,s.g,s.b),o.setXYZ(48,s.r,s.g,s.b),o.setXYZ(49,s.r,s.g,s.b),o.needsUpdate=!0,this}update(){let t=this.geometry,e=this.pointMap,i=1,n=1,s,a;if(je.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse),this.camera.reversedDepth===!0)s=1,a=0;else if(this.camera.coordinateSystem===Hi)s=-1,a=1;else if(this.camera.coordinateSystem===Ns)s=0,a=1;else throw new Error("THREE.CameraHelper.update(): Invalid coordinate system: "+this.camera.coordinateSystem);ei("c",e,t,je,0,0,s),ei("t",e,t,je,0,0,a),ei("n1",e,t,je,-i,-n,s),ei("n2",e,t,je,i,-n,s),ei("n3",e,t,je,-i,n,s),ei("n4",e,t,je,i,n,s),ei("f1",e,t,je,-i,-n,a),ei("f2",e,t,je,i,-n,a),ei("f3",e,t,je,-i,n,a),ei("f4",e,t,je,i,n,a),ei("u1",e,t,je,i*.7,n*1.1,s),ei("u2",e,t,je,-i*.7,n*1.1,s),ei("u3",e,t,je,0,n*2,s),ei("cf1",e,t,je,-i,0,a),ei("cf2",e,t,je,i,0,a),ei("cf3",e,t,je,0,-n,a),ei("cf4",e,t,je,0,n,a),ei("cn1",e,t,je,-i,0,s),ei("cn2",e,t,je,i,0,s),ei("cn3",e,t,je,0,-n,s),ei("cn4",e,t,je,0,n,s),t.getAttribute("position").needsUpdate=!0}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function ei(r,t,e,i,n,s,a){kh.set(n,s,a).unproject(i);let o=t[r];if(o!==void 0){let l=e.getAttribute("position");for(let c=0,h=o.length;c<h;c++)l.setXYZ(o[c],kh.x,kh.y,kh.z)}}var Hh=new di,Hu=class extends ji{constructor(t,e=16776960){let i=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),n=new Float32Array(24),s=new Yt;s.setIndex(new ve(i,1)),s.setAttribute("position",new ve(n,3)),super(s,new _i({color:e,toneMapped:!1})),this.object=t,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&Hh.setFromObject(this.object),Hh.isEmpty())return;let t=Hh.min,e=Hh.max,i=this.geometry.attributes.position,n=i.array;n[0]=e.x,n[1]=e.y,n[2]=e.z,n[3]=t.x,n[4]=e.y,n[5]=e.z,n[6]=t.x,n[7]=t.y,n[8]=e.z,n[9]=e.x,n[10]=t.y,n[11]=e.z,n[12]=e.x,n[13]=e.y,n[14]=t.z,n[15]=t.x,n[16]=e.y,n[17]=t.z,n[18]=t.x,n[19]=t.y,n[20]=t.z,n[21]=e.x,n[22]=t.y,n[23]=t.z,i.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(t){return this.object=t,this.update(),this}copy(t,e){return super.copy(t,e),this.object=t.object,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Gu=class extends ji{constructor(t,e=16776960){let i=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),n=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],s=new Yt;s.setIndex(new ve(i,1)),s.setAttribute("position",new wt(n,3)),super(s,new _i({color:e,toneMapped:!1})),this.box=t,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(t){let e=this.box;e.isEmpty()||(e.getCenter(this.position),e.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(t))}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Vu=class extends An{constructor(t,e=1,i=16776960){let n=i,s=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],a=new Yt;a.setAttribute("position",new wt(s,3)),a.computeBoundingSphere(),super(a,new _i({color:n,toneMapped:!1})),this.type="PlaneHelper",this.plane=t,this.size=e;let o=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],l=new Yt;l.setAttribute("position",new wt(o,3)),l.computeBoundingSphere(),this.add(new fe(l,new un({color:n,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(t){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(t)}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}},Q0=new I,Gh,Nd,Wu=class extends we{constructor(t=new I(0,0,1),e=new I(0,0,0),i=1,n=16776960,s=i*.2,a=s*.2){super(),this.type="ArrowHelper",Gh===void 0&&(Gh=new Yt,Gh.setAttribute("position",new wt([0,0,0,0,1,0],3)),Nd=new Ia(.5,1,5,1),Nd.translate(0,-.5,0)),this.position.copy(e),this.line=new An(Gh,new _i({color:n,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new fe(Nd,new un({color:n,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(i,s,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{Q0.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(Q0,e)}}setLength(t,e=t*.2,i=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(i,e,i),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}},qu=class extends ji{constructor(t=1){let e=[0,0,0,t,0,0,0,0,0,0,t,0,0,0,0,0,0,t],i=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],n=new Yt;n.setAttribute("position",new wt(e,3)),n.setAttribute("color",new wt(i,3));let s=new _i({vertexColors:!0,toneMapped:!1});super(n,s),this.type="AxesHelper"}setColors(t,e,i){let n=new lt,s=this.geometry.attributes.color.array;return n.set(t),n.toArray(s,0),n.toArray(s,3),n.set(e),n.toArray(s,6),n.toArray(s,9),n.set(i),n.toArray(s,12),n.toArray(s,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Xu=class{constructor(){this.type="ShapePath",this.color=new lt,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new ks,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,i,n){return this.currentPath.quadraticCurveTo(t,e,i,n),this}bezierCurveTo(t,e,i,n,s,a){return this.currentPath.bezierCurveTo(t,e,i,n,s,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(l,c){let h=!1,u=c.length;for(let f=0,d=u-1;f<u;d=f++){let p=c[f],g=c[d];p.y>l.y!=g.y>l.y&&l.x<(g.x-p.x)*(l.y-p.y)/(g.y-p.y)+p.x&&(h=!h)}return h}function e(l,c){let h=c.getCenter(new J);if(t(h,l))return h;let u=h.y,f=[],d=l.length;for(let p=0;p<d;p++){let g=l[p],m=l[(p+1)%d];if(g.y>u!=m.y>u){let v=g.x+(u-g.y)*(m.x-g.x)/(m.y-g.y);f.push(v)}}return f.length>1&&(f.sort((p,g)=>p-g),h.x=(f[0]+f[1])/2),h}let i=this.userData.style&&this.userData.style.fillRule||"nonzero";i!=="nonzero"&&i!=="evenodd"&&(St('Fill-rule "'+i+'" is not supported, falling back to "nonzero".'),i="nonzero");let n=i==="nonzero"?(l=>l!==0):(l=>(l&1)!==0),s=[];for(let l of this.subPaths){let c=l.getPoints();if(c.length<3)continue;let h=on.area(c);if(h===0)continue;let u=new Xl;for(let f=0;f<c.length;f++)u.expandByPoint(c[f]);s.push({subPath:l,points:c,boundingBox:u,interiorPoint:e(c,u),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}s.sort((l,c)=>c.absArea-l.absArea);for(let l=0;l<s.length;l++){let c=s[l],h=0;for(let u=l-1;u>=0;u--){let f=s[u];if(f.boundingBox.containsBox(c.boundingBox)&&t(c.interiorPoint,f.points)){c.container=f.exclude?f.container:f,h=f.winding,c.winding+=h;break}}n(c.winding)===n(h)&&(c.exclude=!0)}for(let l of s)l.exclude||(l.role=l.container===null||l.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let l of s){if(l.exclude||l.role!=="outer")continue;let c=new Hs;c.curves=l.subPath.curves,a.push(c),o.set(l,c)}for(let l of s){if(l.exclude||l.role!=="hole")continue;let c=o.get(l.container);if(!c)continue;let h=new ks;h.curves=l.subPath.curves,c.holes.push(h)}return a}},Yu=class extends Gi{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}},ls=by();function by(){let r=new ArrayBuffer(4),t=new Float32Array(r),e=new Uint32Array(r),i=new Uint32Array(512),n=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(i[l]=0,i[l|256]=32768,n[l]=24,n[l|256]=24):c<-14?(i[l]=1024>>-c-14,i[l|256]=1024>>-c-14|32768,n[l]=-c-1,n[l|256]=-c-1):c<=15?(i[l]=c+15<<10,i[l|256]=c+15<<10|32768,n[l]=13,n[l|256]=13):c<128?(i[l]=31744,i[l|256]=64512,n[l]=24,n[l|256]=24):(i[l]=31744,i[l|256]=64512,n[l]=13,n[l|256]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(c&8388608)===0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:t,uint32View:e,baseTable:i,shiftTable:n,mantissaTable:s,exponentTable:a,offsetTable:o}}function wy(r){Math.abs(r)>65504&&St("DataUtils.toHalfFloat(): Value out of range."),r=Qt(r,-65504,65504),ls.floatView[0]=r;let t=ls.uint32View[0],e=t>>23&511;return ls.baseTable[e]+((t&8388607)>>ls.shiftTable[e])}function Ty(r){let t=r>>10;return ls.uint32View[0]=ls.mantissaTable[ls.offsetTable[t]+(r&1023)]+ls.exponentTable[t],ls.floatView[0]}var Ka=class{static toHalfFloat(t){return wy(t)}static fromHalfFloat(t){return Ty(t)}};function Ey(r,t){let e=r.image&&r.image.width?r.image.width/r.image.height:1;return e>t?(r.repeat.x=1,r.repeat.y=e/t,r.offset.x=0,r.offset.y=(1-r.repeat.y)/2):(r.repeat.x=t/e,r.repeat.y=1,r.offset.x=(1-r.repeat.x)/2,r.offset.y=0),r}function Ay(r,t){let e=r.image&&r.image.width?r.image.width/r.image.height:1;return e>t?(r.repeat.x=t/e,r.repeat.y=1,r.offset.x=(1-r.repeat.x)/2,r.offset.y=0):(r.repeat.x=1,r.repeat.y=e/t,r.offset.x=0,r.offset.y=(1-r.repeat.y)/2),r}function Ry(r){return r.repeat.x=1,r.repeat.y=1,r.offset.x=0,r.offset.y=0,r}function Mf(r,t,e,i){let n=Cy(i);switch(e){case pf:return r*t;case Dr:return r*t/n.components*n.byteLength;case Qa:return r*t/n.components*n.byteLength;case ms:return r*t*2/n.components*n.byteLength;case tc:return r*t*2/n.components*n.byteLength;case mf:return r*t*3/n.components*n.byteLength;case xi:return r*t*4/n.components*n.byteLength;case ec:return r*t*4/n.components*n.byteLength;case to:case eo:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case io:case no:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case nc:case rc:return Math.max(r,16)*Math.max(t,8)/4;case ic:case sc:return Math.max(r,8)*Math.max(t,8)/2;case ac:case oc:case cc:case hc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*8;case lc:case so:case uc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case fc:return Math.floor((r+3)/4)*Math.floor((t+3)/4)*16;case dc:return Math.floor((r+4)/5)*Math.floor((t+3)/4)*16;case pc:return Math.floor((r+4)/5)*Math.floor((t+4)/5)*16;case mc:return Math.floor((r+5)/6)*Math.floor((t+4)/5)*16;case gc:return Math.floor((r+5)/6)*Math.floor((t+5)/6)*16;case vc:return Math.floor((r+7)/8)*Math.floor((t+4)/5)*16;case xc:return Math.floor((r+7)/8)*Math.floor((t+5)/6)*16;case _c:return Math.floor((r+7)/8)*Math.floor((t+7)/8)*16;case yc:return Math.floor((r+9)/10)*Math.floor((t+4)/5)*16;case Sc:return Math.floor((r+9)/10)*Math.floor((t+5)/6)*16;case Mc:return Math.floor((r+9)/10)*Math.floor((t+7)/8)*16;case bc:return Math.floor((r+9)/10)*Math.floor((t+9)/10)*16;case wc:return Math.floor((r+11)/12)*Math.floor((t+9)/10)*16;case Tc:return Math.floor((r+11)/12)*Math.floor((t+11)/12)*16;case Ec:case Ac:case Rc:return Math.ceil(r/4)*Math.ceil(t/4)*16;case Cc:case Ic:return Math.ceil(r/4)*Math.ceil(t/4)*8;case ro:case Pc:return Math.ceil(r/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Cy(r){switch(r){case zi:case hf:return{byteLength:1,components:1};case Lr:case uf:case yi:return{byteLength:2,components:1};case jl:case Ql:return{byteLength:2,components:4};case en:case Jl:case bi:return{byteLength:4,components:1};case ff:case df:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${r}.`)}var Zu=class{static contain(t,e){return Ey(t,e)}static cover(t,e){return Ay(t,e)}static fill(t){return Ry(t)}static getByteLength(t,e,i,n){return Mf(t,e,i,n)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?St("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function Lv(){let r=null,t=!1,e=null,i=null;function n(s,a){i=r.requestAnimationFrame(n),e(s,a)}return{start:function(){t!==!0&&e!==null&&r!==null&&(i=r.requestAnimationFrame(n),t=!0)},stop:function(){r!==null&&r.cancelAnimationFrame(i),t=!1},setAnimationLoop:function(s){e=s},setContext:function(s){r=s}}}function Iy(r){let t=new WeakMap;function e(l,c){let h=l.array,u=l.usage,f=h.byteLength,d=r.createBuffer();r.bindBuffer(c,d),r.bufferData(c,h,u),l.onUploadCallback();let p;if(h instanceof Float32Array)p=r.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=r.HALF_FLOAT;else if(h instanceof Uint16Array)p=r.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=r.SHORT;else if(h instanceof Uint32Array)p=r.UNSIGNED_INT;else if(h instanceof Int32Array)p=r.INT;else if(h instanceof Int8Array)p=r.BYTE;else if(h instanceof Uint8Array)p=r.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=r.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:l.version,size:f}}function i(l,c,h){let u=c.array,f=c.updateRanges;if(r.bindBuffer(h,l),f.length===0)r.bufferSubData(h,0,u);else{f.sort(n);let d=0;for(let p=1;p<f.length;p++){let g=f[d],m=f[p];m.start<=g.start+g.count+1?g.count=Math.max(g.count,m.start+m.count-g.start):(++d,f[d]=m)}f.length=d+1;for(let p=0,g=f.length;p<g;p++){let m=f[p];r.bufferSubData(h,m.start*u.BYTES_PER_ELEMENT,u,m.start,m.count)}c.clearUpdateRanges()}c.onUploadCallback()}function n(l,c){return l.start-c.start}function s(l){return l.isInterleavedBufferAttribute&&(l=l.data),t.get(l)}function a(l){l.isInterleavedBufferAttribute&&(l=l.data);let c=t.get(l);c&&(r.deleteBuffer(c.buffer),t.delete(l))}function o(l,c){if(l.isInterleavedBufferAttribute&&(l=l.data),l.isGLBufferAttribute){let u=t.get(l);(!u||u.version<l.version)&&t.set(l,{buffer:l.buffer,type:l.type,bytesPerElement:l.elementSize,version:l.version});return}let h=t.get(l);if(h===void 0)t.set(l,e(l,c));else if(h.version<l.version){if(h.size!==l.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");i(h.buffer,l,c),h.version=l.version}}return{get:s,remove:a,update:o}}var Py=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Ly=`#ifdef USE_ALPHAHASH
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
#endif`,Dy=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Ny=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Uy=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Fy=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Oy=`#ifdef USE_AOMAP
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
#endif`,zy=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,By=`#ifdef USE_BATCHING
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
#endif`,ky=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Hy=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Gy=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Vy=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Wy=`#ifdef USE_IRIDESCENCE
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
#endif`,qy=`#ifdef USE_BUMPMAP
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
#endif`,Xy=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Yy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Zy=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ky=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,$y=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Jy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,jy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Qy=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,t1=`#define PI 3.141592653589793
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
} // validated`,e1=`vec3 transformedNormal = objectNormal;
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
#endif`,i1=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,n1=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,s1=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,r1=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,a1="gl_FragColor = linearToOutputTexel( gl_FragColor );",o1=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,l1=`#ifdef USE_ENVMAP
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
#endif`,c1=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,h1=`#ifdef USE_ENVMAP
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
#endif`,u1=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,f1=`#ifdef USE_ENVMAP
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
#endif`,d1=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,p1=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,m1=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,g1=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,v1=`#ifdef USE_GRADIENTMAP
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
}`,x1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,_1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,y1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,S1=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,M1=`#ifdef USE_ANISOTROPY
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
#endif`,b1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,w1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,T1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,E1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,A1=`PhysicalMaterial material;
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
#endif`,R1=`uniform sampler2D dfgLUT;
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
}`,C1=`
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
#endif`,I1=`#if defined( RE_IndirectDiffuse )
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
#endif`,P1=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,L1=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,D1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,N1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,U1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,F1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,O1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,z1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,B1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,k1=`#if defined( USE_POINTS_UV )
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
#endif`,H1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,G1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,V1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,W1=`#if defined( USE_MORPHCOLORS )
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
#endif`,q1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,X1=`#ifdef USE_MORPHTARGETS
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
#endif`,Y1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Z1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,K1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,$1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,J1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,j1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Q1=`#ifdef USE_NORMALMAP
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
#endif`,tS=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,eS=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,iS=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,nS=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,sS=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,rS=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,aS=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,oS=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,lS=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,cS=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,hS=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,uS=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,fS=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,dS=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,pS=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,mS=`float getShadowMask() {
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
}`,gS=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,vS=`#ifdef USE_SKINNING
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
#endif`,xS=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,_S=`#ifdef USE_SKINNING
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
#endif`,yS=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,SS=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,MS=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,bS=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,wS=`#ifdef USE_TRANSMISSION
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
#endif`,TS=`#ifdef USE_TRANSMISSION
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
#endif`,ES=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,AS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,RS=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,CS=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,IS=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,PS=`uniform sampler2D t2D;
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
}`,LS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,DS=`uniform float backgroundBlurriness;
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
}`,NS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,US=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,FS=`#include <common>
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
}`,OS=`#if DEPTH_PACKING == 3200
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
}`,zS=`#define DISTANCE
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
}`,BS=`#define DISTANCE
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
}`,kS=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,HS=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,GS=`uniform float scale;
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
}`,VS=`uniform vec3 diffuse;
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
}`,WS=`#include <common>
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
}`,qS=`uniform vec3 diffuse;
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
}`,XS=`#define LAMBERT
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
}`,YS=`#define LAMBERT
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
}`,ZS=`#define MATCAP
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
}`,KS=`#define MATCAP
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
}`,$S=`#define NORMAL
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
}`,JS=`#define NORMAL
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
}`,jS=`#define PHONG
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
}`,QS=`#define PHONG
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
}`,tM=`#define STANDARD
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
}`,eM=`#define STANDARD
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
}`,iM=`#define TOON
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
}`,nM=`#define TOON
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
}`,sM=`uniform float size;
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
}`,rM=`uniform vec3 diffuse;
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
}`,aM=`#include <common>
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
}`,oM=`uniform vec3 color;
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
}`,lM=`uniform float rotation;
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
}`,cM=`uniform vec3 diffuse;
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
}`,he={alphahash_fragment:Py,alphahash_pars_fragment:Ly,alphamap_fragment:Dy,alphamap_pars_fragment:Ny,alphatest_fragment:Uy,alphatest_pars_fragment:Fy,aomap_fragment:Oy,aomap_pars_fragment:zy,batching_pars_vertex:By,batching_vertex:ky,begin_vertex:Hy,beginnormal_vertex:Gy,bsdfs:Vy,iridescence_fragment:Wy,bumpmap_pars_fragment:qy,clipping_planes_fragment:Xy,clipping_planes_pars_fragment:Yy,clipping_planes_pars_vertex:Zy,clipping_planes_vertex:Ky,color_fragment:$y,color_pars_fragment:Jy,color_pars_vertex:jy,color_vertex:Qy,common:t1,defaultnormal_vertex:e1,displacementmap_pars_vertex:i1,displacementmap_vertex:n1,emissivemap_fragment:s1,emissivemap_pars_fragment:r1,colorspace_fragment:a1,colorspace_pars_fragment:o1,envmap_fragment:l1,envmap_common_pars_fragment:c1,envmap_pars_fragment:h1,envmap_pars_vertex:u1,envmap_physical_pars_fragment:M1,envmap_vertex:f1,fog_vertex:d1,fog_pars_vertex:p1,fog_fragment:m1,fog_pars_fragment:g1,gradientmap_pars_fragment:v1,lightmap_pars_fragment:x1,lights_lambert_fragment:_1,lights_lambert_pars_fragment:y1,lights_pars_begin:S1,lights_toon_fragment:b1,lights_toon_pars_fragment:w1,lights_phong_fragment:T1,lights_phong_pars_fragment:E1,lights_physical_fragment:A1,lights_physical_pars_fragment:R1,lights_fragment_begin:C1,lights_fragment_maps:I1,lights_fragment_end:P1,lightprobes_pars_fragment:L1,logdepthbuf_fragment:D1,logdepthbuf_pars_fragment:N1,logdepthbuf_pars_vertex:U1,logdepthbuf_vertex:F1,map_fragment:O1,map_pars_fragment:z1,map_particle_fragment:B1,map_particle_pars_fragment:k1,metalnessmap_fragment:H1,metalnessmap_pars_fragment:G1,morphinstance_vertex:V1,morphcolor_vertex:W1,morphnormal_vertex:q1,morphtarget_pars_vertex:X1,morphtarget_vertex:Y1,normal_fragment_begin:Z1,normal_fragment_maps:K1,normal_pars_fragment:$1,normal_pars_vertex:J1,normal_vertex:j1,normalmap_pars_fragment:Q1,clearcoat_normal_fragment_begin:tS,clearcoat_normal_fragment_maps:eS,clearcoat_pars_fragment:iS,iridescence_pars_fragment:nS,opaque_fragment:sS,packing:rS,premultiplied_alpha_fragment:aS,project_vertex:oS,dithering_fragment:lS,dithering_pars_fragment:cS,roughnessmap_fragment:hS,roughnessmap_pars_fragment:uS,shadowmap_pars_fragment:fS,shadowmap_pars_vertex:dS,shadowmap_vertex:pS,shadowmask_pars_fragment:mS,skinbase_vertex:gS,skinning_pars_vertex:vS,skinning_vertex:xS,skinnormal_vertex:_S,specularmap_fragment:yS,specularmap_pars_fragment:SS,tonemapping_fragment:MS,tonemapping_pars_fragment:bS,transmission_fragment:wS,transmission_pars_fragment:TS,uv_pars_fragment:ES,uv_pars_vertex:AS,uv_vertex:RS,worldpos_vertex:CS,background_vert:IS,background_frag:PS,backgroundCube_vert:LS,backgroundCube_frag:DS,cube_vert:NS,cube_frag:US,depth_vert:FS,depth_frag:OS,distance_vert:zS,distance_frag:BS,equirect_vert:kS,equirect_frag:HS,linedashed_vert:GS,linedashed_frag:VS,meshbasic_vert:WS,meshbasic_frag:qS,meshlambert_vert:XS,meshlambert_frag:YS,meshmatcap_vert:ZS,meshmatcap_frag:KS,meshnormal_vert:$S,meshnormal_frag:JS,meshphong_vert:jS,meshphong_frag:QS,meshphysical_vert:tM,meshphysical_frag:eM,meshtoon_vert:iM,meshtoon_frag:nM,points_vert:sM,points_frag:rM,shadow_vert:aM,shadow_frag:oM,sprite_vert:lM,sprite_frag:cM},oo=class extends Ze{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let i={width:t,height:t,depth:1},n=[i,i,i,i,i,i];this.texture=new zs(n),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let i={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},n=new Bs(5,5,5),s=new Le({name:"CubemapFromEquirect",uniforms:Nr(i.uniforms),vertexShader:i.vertexShader,fragmentShader:i.fragmentShader,side:hi,blending:qs});s.uniforms.tEquirect.value=e;let a=new fe(n,s),o=e.minFilter;return e.minFilter===tn&&(e.minFilter=Me),new Ar(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,i=!0,n=!0){let s=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,i,n);t.setRenderTarget(s)}},Tf=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new Ar(1,10,null),this._boxMesh=new fe(new Bs(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let i;return t.mapping===dn||t.mapping===Kn?(this._cubemapMaterial===null&&(this._cubemapMaterial=fv(this._name)),i=this._cubemapMaterial,i.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=uv(this._name)),i=this._equirectMaterial),i.uniforms.envMap.value=t,this.render(e,0,i),e}render(t,e,i){let n=this._boxMesh,s=this._cubeCamera;n.material=i,s.renderTarget=t,s.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),s.update(this._renderer,n),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fv(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=uv(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Ef(r,t,e){return new oo(r,{minFilter:tn,generateMipmaps:t,type:yi,colorSpace:Ds,depthBuffer:e})}function lo(r,t,e){return new Le({name:r,uniforms:t,vertexShader:he.cube_vert,fragmentShader:e,side:hi,blending:qs,depthTest:!1,depthWrite:!1})}function uv(r){return lo(r+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function fv(r){return lo(r+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var hM=256,dv=256,uM=512,Vp=class{constructor(t){this._cubeMapGenerator=new Tf(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,i=null){let n=e*9-1,s=(n<0?Math.max(n+1,0):Math.pow(2,n))/64,a=Math.min(Math.max(Nc(6/s),16),hM),o=Math.min(2*a,dv),l=2/o,c=2/a,h=Math.max(Math.sqrt(Math.max(s*s-c*c/3-l*l/6,0)),.25*c);i!==null&&i.width!==a&&(i.dispose(),i=null),i===null&&(i=Ef(a,!1,!1),i.texture.minFilter=Me);let u=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=fM());let f=this._blurMaterial.uniforms;return f.envMap.value=u.texture,f.falloff.value=-.5/(h*h),f.level.value=Math.log2(u.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*h/l):0,this._cubeMapGenerator.render(i,0,this._blurMaterial),i}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,n=t.mapping===dn||t.mapping===Kn?e[0].width||e[0].image.width:e.width/8,s=Math.min(Math.max(Nc(n),dv),uM);return this._sourceTarget!==null&&this._sourceTarget.width!==s&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Ef(s,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function fM(){return lo("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Tt={common:{diffuse:{value:new lt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ne},alphaMap:{value:null},alphaMapTransform:{value:new ne},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ne}},envmap:{envMap:{value:null},envMapRotation:{value:new ne},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ne}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ne}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ne},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ne},normalScale:{value:new J(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ne},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ne}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ne}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ne}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new lt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new lt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ne},alphaTest:{value:0},uvTransform:{value:new ne}},sprite:{diffuse:{value:new lt(16777215)},opacity:{value:1},center:{value:new J(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ne},alphaMap:{value:null},alphaMapTransform:{value:new ne},alphaTest:{value:0}}},Un={basic:{uniforms:Ii([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.fog]),vertexShader:he.meshbasic_vert,fragmentShader:he.meshbasic_frag},lambert:{uniforms:Ii([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new lt(0)},envMapIntensity:{value:1}}]),vertexShader:he.meshlambert_vert,fragmentShader:he.meshlambert_frag},phong:{uniforms:Ii([Tt.common,Tt.specularmap,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,Tt.lights,{emissive:{value:new lt(0)},specular:{value:new lt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:he.meshphong_vert,fragmentShader:he.meshphong_frag},standard:{uniforms:Ii([Tt.common,Tt.envmap,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.roughnessmap,Tt.metalnessmap,Tt.fog,Tt.lights,{emissive:{value:new lt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:he.meshphysical_vert,fragmentShader:he.meshphysical_frag},toon:{uniforms:Ii([Tt.common,Tt.aomap,Tt.lightmap,Tt.emissivemap,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.gradientmap,Tt.fog,Tt.lights,{emissive:{value:new lt(0)}}]),vertexShader:he.meshtoon_vert,fragmentShader:he.meshtoon_frag},matcap:{uniforms:Ii([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,Tt.fog,{matcap:{value:null}}]),vertexShader:he.meshmatcap_vert,fragmentShader:he.meshmatcap_frag},points:{uniforms:Ii([Tt.points,Tt.fog]),vertexShader:he.points_vert,fragmentShader:he.points_frag},dashed:{uniforms:Ii([Tt.common,Tt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:he.linedashed_vert,fragmentShader:he.linedashed_frag},depth:{uniforms:Ii([Tt.common,Tt.displacementmap]),vertexShader:he.depth_vert,fragmentShader:he.depth_frag},normal:{uniforms:Ii([Tt.common,Tt.bumpmap,Tt.normalmap,Tt.displacementmap,{opacity:{value:1}}]),vertexShader:he.meshnormal_vert,fragmentShader:he.meshnormal_frag},sprite:{uniforms:Ii([Tt.sprite,Tt.fog]),vertexShader:he.sprite_vert,fragmentShader:he.sprite_frag},background:{uniforms:{uvTransform:{value:new ne},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:he.background_vert,fragmentShader:he.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ne}},vertexShader:he.backgroundCube_vert,fragmentShader:he.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:he.cube_vert,fragmentShader:he.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:he.equirect_vert,fragmentShader:he.equirect_frag},distance:{uniforms:Ii([Tt.common,Tt.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:he.distance_vert,fragmentShader:he.distance_frag},shadow:{uniforms:Ii([Tt.lights,Tt.fog,{color:{value:new lt(0)},opacity:{value:1}}]),vertexShader:he.shadow_vert,fragmentShader:he.shadow_frag}};Un.physical={uniforms:Ii([Un.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ne},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ne},clearcoatNormalScale:{value:new J(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ne},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new ne},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ne},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ne},sheen:{value:0},sheenColor:{value:new lt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ne},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ne},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ne},transmissionSamplerSize:{value:new J},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ne},attenuationDistance:{value:0},attenuationColor:{value:new lt(0)},specularColor:{value:new lt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ne},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ne},anisotropyVector:{value:new J},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ne}}]),vertexShader:he.meshphysical_vert,fragmentShader:he.meshphysical_frag};var bf={r:0,b:0,g:0},dM=new Jt,Dv=new ne;Dv.set(-1,0,0,0,1,0,0,0,1);function pM(r,t,e,i,n,s){let a=new lt(0),o=n===!0?0:1,l,c,h=null,u=0,f=null,d=new WeakMap,p=null;function g(b){let M=b.isScene===!0?b.background:null;if(M&&M.isTexture){let x=M.mapping;(x===dn||x===Kn||x===Ir||x===Pr)&&b.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=m(b):M=t.get(M)}return M}function m(b){let M=b.background,x=d.get(b);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},d.set(b,x));let w=b.backgroundBlurriness;if(x.texture!==M||x.version!==M.pmremVersion||x.blurriness!==w){let P=M.image;if(!(P&&(M.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;p===null&&(p=new Vp(r)),x.renderTarget=p.fromTexture(M,w,x.renderTarget),x.texture!==M&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),M.addEventListener("dispose",x.onTextureDispose),x.texture=M),x.version=M.pmremVersion,x.blurriness=w}return x.renderTarget.texture}function v(b){let M=!1,x=g(b);x===null?S(a,o):x&&x.isColor&&(S(x,1),M=!0);let w=r.xr.getEnvironmentBlendMode();w==="additive"?e.buffers.color.setClear(0,0,0,1,s):w==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,s),(r.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),r.clear(r.autoClearColor,r.autoClearDepth,r.autoClearStencil))}function _(b,M){let x=g(M);x&&x.isCubeTexture?(c===void 0&&(c=new fe(new Bs(1,1,1),new Le({name:"BackgroundCubeMaterial",uniforms:Nr(Un.backgroundCube.uniforms),vertexShader:Un.backgroundCube.vertexShader,fragmentShader:Un.backgroundCube.fragmentShader,side:hi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(w,P,A){this.matrixWorld.copyPosition(A.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),i.update(c)),c.material.uniforms.envMap.value=x,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(dM.makeRotationFromEuler(M.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Dv),c.material.toneMapped=ge.getTransfer(x.colorSpace)!==Pe,(h!==x||u!==x.version||f!==r.toneMapping)&&(c.material.needsUpdate=!0,h=x,u=x.version,f=r.toneMapping),c.layers.enableAll(),b.unshift(c,c.geometry,c.material,0,0,null)):x&&x.isTexture&&(l===void 0&&(l=new fe(new Cn(2,2),new Le({name:"BackgroundMaterial",uniforms:Nr(Un.background.uniforms),vertexShader:Un.background.vertexShader,fragmentShader:Un.background.fragmentShader,side:Dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),i.update(l)),l.material.uniforms.t2D.value=x,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=ge.getTransfer(x.colorSpace)!==Pe,x.matrixAutoUpdate===!0&&x.updateMatrix(),l.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||u!==x.version||f!==r.toneMapping)&&(l.material.needsUpdate=!0,h=x,u=x.version,f=r.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function S(b,M){b.getRGB(bf,Pp(r)),e.buffers.color.setClear(bf.r,bf.g,bf.b,M,s)}function y(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(b,M=1){a.set(b),o=M,S(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(b){o=b,S(a,o)},render:v,addToRenderList:_,dispose:y}}function mM(r,t){let e=r.getParameter(r.MAX_VERTEX_ATTRIBS),i={},n=f(null),s=n,a=!1;function o(C,N,U,O,G){let q=!1,k=u(C,O,U,N);s!==k&&(s=k,c(s.object)),q=d(C,O,U,G),q&&p(C,O,U,G),G!==null&&t.update(G,r.ELEMENT_ARRAY_BUFFER),(q||a)&&(a=!1,y(C,N,U,O),G!==null&&r.bindBuffer(r.ELEMENT_ARRAY_BUFFER,t.get(G).buffer))}function l(){return r.createVertexArray()}function c(C){return r.bindVertexArray(C)}function h(C){return r.deleteVertexArray(C)}function u(C,N,U,O){let G=O.wireframe===!0,q=i[N.id];q===void 0&&(q={},i[N.id]=q);let k=C.isInstancedMesh===!0?C.id:0,Q=q[k];Q===void 0&&(Q={},q[k]=Q);let V=Q[U.id];V===void 0&&(V={},Q[U.id]=V);let tt=V[G];return tt===void 0&&(tt=f(l()),V[G]=tt),tt}function f(C){let N=[],U=[],O=[];for(let G=0;G<e;G++)N[G]=0,U[G]=0,O[G]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:N,enabledAttributes:U,attributeDivisors:O,object:C,attributes:{},index:null}}function d(C,N,U,O){let G=s.attributes,q=N.attributes,k=0,Q=U.getAttributes();for(let V in Q)if(Q[V].location>=0){let ut=G[V],Et=q[V];if(Et===void 0&&(V==="instanceMatrix"&&C.instanceMatrix&&(Et=C.instanceMatrix),V==="instanceColor"&&C.instanceColor&&(Et=C.instanceColor)),ut===void 0||ut.attribute!==Et||Et&&ut.data!==Et.data)return!0;k++}return s.attributesNum!==k||s.index!==O}function p(C,N,U,O){let G={},q=N.attributes,k=0,Q=U.getAttributes();for(let V in Q)if(Q[V].location>=0){let ut=q[V];ut===void 0&&(V==="instanceMatrix"&&C.instanceMatrix&&(ut=C.instanceMatrix),V==="instanceColor"&&C.instanceColor&&(ut=C.instanceColor));let Et={};Et.attribute=ut,ut&&ut.data&&(Et.data=ut.data),G[V]=Et,k++}s.attributes=G,s.attributesNum=k,s.index=O}function g(){let C=s.newAttributes;for(let N=0,U=C.length;N<U;N++)C[N]=0}function m(C){v(C,0)}function v(C,N){let U=s.newAttributes,O=s.enabledAttributes,G=s.attributeDivisors;U[C]=1,O[C]===0&&(r.enableVertexAttribArray(C),O[C]=1),G[C]!==N&&(r.vertexAttribDivisor(C,N),G[C]=N)}function _(){let C=s.newAttributes,N=s.enabledAttributes;for(let U=0,O=N.length;U<O;U++)N[U]!==C[U]&&(r.disableVertexAttribArray(U),N[U]=0)}function S(C,N,U,O,G,q,k){k===!0?r.vertexAttribIPointer(C,N,U,G,q):r.vertexAttribPointer(C,N,U,O,G,q)}function y(C,N,U,O){g();let G=O.attributes,q=U.getAttributes(),k=N.defaultAttributeValues;for(let Q in q){let V=q[Q];if(V.location>=0){let tt=G[Q];if(tt===void 0&&(Q==="instanceMatrix"&&C.instanceMatrix&&(tt=C.instanceMatrix),Q==="instanceColor"&&C.instanceColor&&(tt=C.instanceColor)),tt!==void 0){let ut=tt.normalized,Et=tt.itemSize,Kt=t.get(tt);if(Kt===void 0)continue;let Y=Kt.buffer,ft=Kt.type,Rt=Kt.bytesPerElement,kt=ft===r.INT||ft===r.UNSIGNED_INT||tt.gpuType===Jl;if(tt.isInterleavedBufferAttribute){let xt=tt.data,Gt=xt.isInterleavedBuffer===!0?xt.stride:xt.itemSize,ze=tt.offset;if(xt.isInstancedInterleavedBuffer||xt.isInstancedBufferAttribute){for(let qt=0;qt<V.locationSize;qt++)v(V.location+qt,xt.meshPerAttribute);C.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=xt.meshPerAttribute*xt.count)}else for(let qt=0;qt<V.locationSize;qt++)m(V.location+qt);r.bindBuffer(r.ARRAY_BUFFER,Y);for(let qt=0;qt<V.locationSize;qt++)S(V.location+qt,Et/V.locationSize,ft,ut,Gt*Rt,(ze+Et/V.locationSize*qt)*Rt,kt)}else{if(tt.isInstancedBufferAttribute){for(let xt=0;xt<V.locationSize;xt++)v(V.location+xt,tt.meshPerAttribute);C.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=tt.meshPerAttribute*tt.count)}else for(let xt=0;xt<V.locationSize;xt++)m(V.location+xt);r.bindBuffer(r.ARRAY_BUFFER,Y);for(let xt=0;xt<V.locationSize;xt++)S(V.location+xt,Et/V.locationSize,ft,ut,Et*Rt,Et/V.locationSize*xt*Rt,kt)}}else if(k!==void 0){let ut=k[Q];if(ut!==void 0)switch(ut.length){case 2:r.vertexAttrib2fv(V.location,ut);break;case 3:r.vertexAttrib3fv(V.location,ut);break;case 4:r.vertexAttrib4fv(V.location,ut);break;default:r.vertexAttrib1fv(V.location,ut)}}}}_()}function b(){P();for(let C in i){let N=i[C];for(let U in N){let O=N[U];for(let G in O){let q=O[G];for(let k in q)h(q[k].object),delete q[k];delete O[G]}}delete i[C]}}function M(C){if(i[C.id]===void 0)return;let N=i[C.id];for(let U in N){let O=N[U];for(let G in O){let q=O[G];for(let k in q)h(q[k].object),delete q[k];delete O[G]}}delete i[C.id]}function x(C){for(let N in i){let U=i[N];for(let O in U){let G=U[O];if(G[C.id]===void 0)continue;let q=G[C.id];for(let k in q)h(q[k].object),delete q[k];delete G[C.id]}}}function w(C){for(let N in i){let U=i[N],O=C.isInstancedMesh===!0?C.id:0,G=U[O];if(G!==void 0){for(let q in G){let k=G[q];for(let Q in k)h(k[Q].object),delete k[Q];delete G[q]}delete U[O],Object.keys(U).length===0&&delete i[N]}}}function P(){A(),a=!0,s!==n&&(s=n,c(s.object))}function A(){n.geometry=null,n.program=null,n.wireframe=!1}return{setup:o,reset:P,resetDefaultState:A,dispose:b,releaseStatesOfGeometry:M,releaseStatesOfObject:w,releaseStatesOfProgram:x,initAttributes:g,enableAttribute:m,disableUnusedAttributes:_}}function gM(r,t,e){let i;function n(l){i=l}function s(l,c){r.drawArrays(i,l,c),e.update(c,i,1)}function a(l,c,h){h!==0&&(r.drawArraysInstanced(i,l,c,h),e.update(c,i,h))}function o(l,c,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(i,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];e.update(f,i,1)}this.setMode=n,this.render=s,this.renderInstances=a,this.renderMultiDraw=o}function vM(r,t,e,i){let n;function s(){if(n!==void 0)return n;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");n=r.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n}function a(x){return!(x!==xi&&i.convert(x)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let w=x===yi&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==zi&&x!==bi&&!w&&i.convert(x)!==r.getParameter(r.IMPLEMENTATION_COLOR_READ_TYPE))}function l(x){if(x==="highp"){if(r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.HIGH_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&r.getShaderPrecisionFormat(r.VERTEX_SHADER,r.MEDIUM_FLOAT).precision>0&&r.getShaderPrecisionFormat(r.FRAGMENT_SHADER,r.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=e.precision!==void 0?e.precision:"highp",h=l(c);h!==c&&(St("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),f=e.logarithmicDepthBuffer===!0&&u===!1;e.reversedDepthBuffer===!0&&u===!1&&St("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&u===!0&&St("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=r.getParameter(r.MAX_TEXTURE_IMAGE_UNITS),p=r.getParameter(r.MAX_VERTEX_TEXTURE_IMAGE_UNITS),g=r.getParameter(r.MAX_TEXTURE_SIZE),m=r.getParameter(r.MAX_CUBE_MAP_TEXTURE_SIZE),v=r.getParameter(r.MAX_VERTEX_ATTRIBS),_=r.getParameter(r.MAX_VERTEX_UNIFORM_VECTORS),S=r.getParameter(r.MAX_VARYING_VECTORS),y=r.getParameter(r.MAX_FRAGMENT_UNIFORM_VECTORS),b=r.getParameter(r.MAX_SAMPLES),M=r.getParameter(r.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:s,getMaxPrecision:l,textureFormatReadable:a,textureTypeReadable:o,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:g,maxCubemapSize:m,maxAttributes:v,maxVertexUniforms:_,maxVaryings:S,maxFragmentUniforms:y,maxSamples:b,samples:M}}function xM(r){let t=this,e=null,i=0,n=!1,s=!1,a=new Si,o=new ne,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||i!==0||n;return n=f,i=u.length,d},this.beginShadows=function(){s=!0,h(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,g=u.clipIntersection,m=u.clipShadows,v=r.get(u);if(!n||p===null||p.length===0||s&&!m)s?h(null):c();else{let _=s?0:i,S=_*4,y=v.clippingState||null;l.value=y,y=h(p,f,S,d);for(let b=0;b!==S;++b)y[b]=e[b];v.clippingState=y,this.numIntersection=g?this.numPlanes:0,this.numPlanes+=_}};function c(){l.value!==e&&(l.value=e,l.needsUpdate=i>0),t.numPlanes=i,t.numIntersection=0}function h(u,f,d,p){let g=u!==null?u.length:0,m=null;if(g!==0){if(m=l.value,p!==!0||m===null){let v=d+g*4,_=f.matrixWorldInverse;o.getNormalMatrix(_),(m===null||m.length<v)&&(m=new Float32Array(v));for(let S=0,y=d;S!==g;++S,y+=4)a.copy(u[S]).applyMatrix4(_,o),a.normal.toArray(m,y),m[y+3]=a.constant}l.value=m,l.needsUpdate=!0}return t.numPlanes=g,t.numIntersection=0,m}}var pv=256,_M=3,yM=20,Nv=256,Uv=16,SM=3,MM=new I,bM=new lt,Ur=class r{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Tf(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,i=.1,n=100,s={}){let{size:a=256,position:o=MM}=s,l=this._renderer;this._setSize(a);let c=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,g=t.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,g===null&&(t.background=l.getClearColor(bM));let m=new Ar(i,n,h);return m.position.copy(o),m.update(l,t),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,t.background=g,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,e)),this._applyPMREM(c),c}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(pv,Nc(t))}_fromTexture(t,e){t.mapping===dn||t.mapping===Kn?this._setSize(t.image.length===0?pv:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let i=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(i),i}_allocateTarget(){let t=this._cubeSize,e=Ef(t,!1,!1),i=Math.log2(t)-_M;for(let n=0;n<=i;n++)e.texture.mipmaps.push({width:t>>n,height:t>>n});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,i=this._sourceTarget;return(i===null||i.width!==e||t&&i.depthBuffer===!1)&&(i!==null&&i.dispose(),this._sourceTarget=Ef(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=wM(),this._integrationMaterial=TM());let e=this._cubeSize,i=t.texture.mipmaps.length-1,n=this._ggxMaterial.uniforms;n.envMap.value=this._sourceTarget.texture;let s=this._integrationMaterial.uniforms;s.envMap.value=this._sourceTarget.texture,s.sourceLod.value=Math.log2(e/Uv);for(let a=0;a<=i;a++){let o=r.lodToRoughness(a,i);if(a>i-SM)s.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let l=o>0?Math.log2(e)+.5*Math.log2(6/(Nv*Math.pow(o,4)))+.5:0;n.roughness.value=o,n.lodBias.value=l,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=EM());let i=this._blurMaterial,n=i.uniforms,s=this._sourceTarget;n.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,n.envMap.value=s.texture,this._cubeMapGenerator.render(t,0,i),n.envMap.value=t.texture,this._cubeMapGenerator.render(s,0,i)}};function wM(){return lo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Nv}u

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
	`)}function TM(){return lo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Uv}},`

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
	`)}function EM(){return lo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${yM}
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
	`)}function AM(r){let t=new WeakMap,e=new WeakMap,i=null;function n(f,d=!1){return f==null?null:d?a(f):s(f)}function s(f){if(f&&f.isTexture){let d=f.mapping;if(d===Ir||d===Pr)if(t.has(f)){let p=t.get(f).texture;return o(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let g=new oo(p.height);return g.fromEquirectangularTexture(r,f),t.set(f,g),f.addEventListener("dispose",c),o(g.texture,f.mapping)}else return null}}return f}function a(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===Ir||d===Pr,g=d===dn||d===Kn;if(p||g){let m=e.get(f),v=m!==void 0?m.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==v)return i===null&&(i=new Ur(r)),m=p?i.fromEquirectangular(f,m):i.fromCubemap(f,m),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),m.texture;if(m!==void 0)return m.texture;{let _=f.image;return p&&_&&_.height>0||g&&_&&l(_)?(i===null&&(i=new Ur(r)),m=p?i.fromEquirectangular(f):i.fromCubemap(f),m.texture.pmremVersion=f.pmremVersion,e.set(f,m),f.addEventListener("dispose",h),m.texture):null}}}return f}function o(f,d){return d===Ir?f.mapping=dn:d===Pr&&(f.mapping=Kn),f}function l(f){let d=0,p=6;for(let g=0;g<p;g++)f[g]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function u(){t=new WeakMap,e=new WeakMap,i!==null&&(i.dispose(),i=null)}return{get:n,dispose:u}}function RM(r){let t={};function e(i){if(t[i]!==void 0)return t[i];let n=r.getExtension(i);return t[i]=n,n}return{has:function(i){return e(i)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(i){let n=e(i);return n===null&&Mi("WebGLRenderer: "+i+" extension not supported."),n}}}function CM(r,t,e,i){let n={},s=new WeakMap,a=new FinalizationRegistry(p=>delete n[p]);function o(p){l(p.target)}function l(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete n[p.id],a.unregister(p);let g=s.get(p);g&&(t.remove(g),s.delete(p)),i.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function c(p,g){return n[g.id]!==void 0||(g.addEventListener("dispose",o),n[g.id]=new WeakRef(g),a.register(g,g.id,g),e.memory.geometries++),g}function h(p){let g=p.attributes;for(let m in g)t.update(g[m],r.ARRAY_BUFFER)}function u(p){let g=p.index,m=p.attributes.position,v=0;if(m===void 0)return;let _=g!==null?g.count:m.count-1,S=m.count>=65535?ba:Ma,y=new S(Math.ceil(_/3)*6,1),b=y.array;if(g!==null){let x=g.array;v=g.version;for(let w=0,P=0;w<_;w+=3){let A=x[w+0],C=x[w+1],N=x[w+2];b[P++]=A,b[P++]=C,b[P++]=C,b[P++]=N,b[P++]=N,b[P++]=A}}else{v=m.version;for(let x=0,w=0;x<_;x+=3){let P=x+0,A=x+1,C=x+2;b[w++]=P,b[w++]=A,b[w++]=A,b[w++]=C,b[w++]=C,b[w++]=P}}y.version=v;let M=s.get(p);M&&t.remove(M),s.set(p,y)}function f(p){let g=s.get(p);if(g){let m=p.index;m!==null&&g.version<m.version&&u(p)}else u(p);return s.get(p)}function d(){for(let p in n){let g=n[p].deref();g!==void 0&&l(g)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function IM(r,t,e){let i;function n(u){i=u}let s,a;function o(u){s=u.type,a=u.bytesPerElement}function l(u,f){r.drawElements(i,f,s,u*a),e.update(f,i,1)}function c(u,f,d){d!==0&&(r.drawElementsInstanced(i,f,s,u*a,d),e.update(f,i,d))}function h(u,f,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(i,f,0,s,u,0,d);let g=0;for(let m=0;m<d;m++)g+=f[m];e.update(g,i,1)}this.setMode=n,this.setIndex=o,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function PM(r){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function i(s,a,o){switch(e.calls++,a){case r.TRIANGLES:e.triangles+=o*(s/3);break;case r.LINES:e.lines+=o*(s/2);break;case r.LINE_STRIP:e.lines+=o*(s-1);break;case r.LINE_LOOP:e.lines+=o*s;break;case r.POINTS:e.points+=o*s;break;default:Ot("WebGLInfo: Unknown draw mode:",a);break}}function n(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:n,update:i}}function LM(r,t,e){let i=new WeakMap,n=new ae;function s(a,o,l){let c=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=h!==void 0?h.length:0,f=i.get(o);if(f===void 0||f.count!==u){let P=function(){x.dispose(),i.delete(o),o.removeEventListener("dispose",P)};f!==void 0&&f.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,g=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],v=o.morphAttributes.normal||[],_=o.morphAttributes.color||[],S=0;d===!0&&(S=1),p===!0&&(S=2),g===!0&&(S=3);let y=o.attributes.position.count*S,b=1;y>t.maxTextureSize&&(b=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let M=new Float32Array(y*b*4*u),x=new dr(M,y,b,u);x.type=bi,x.needsUpdate=!0;let w=S*4;for(let A=0;A<u;A++){let C=m[A],N=v[A],U=_[A],O=y*b*4*A;for(let G=0;G<C.count;G++){let q=G*w;d===!0&&(n.fromBufferAttribute(C,G),M[O+q+0]=n.x,M[O+q+1]=n.y,M[O+q+2]=n.z,M[O+q+3]=0),p===!0&&(n.fromBufferAttribute(N,G),M[O+q+4]=n.x,M[O+q+5]=n.y,M[O+q+6]=n.z,M[O+q+7]=0),g===!0&&(n.fromBufferAttribute(U,G),M[O+q+8]=n.x,M[O+q+9]=n.y,M[O+q+10]=n.z,M[O+q+11]=U.itemSize===4?n.w:1)}}f={count:u,texture:x,size:new J(y,b)},i.set(o,f),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)l.getUniforms().setValue(r,"morphTexture",a.morphTexture,e);else{let d=0;for(let g=0;g<c.length;g++)d+=c[g];let p=o.morphTargetsRelative?1:1-d;l.getUniforms().setValue(r,"morphTargetBaseInfluence",p),l.getUniforms().setValue(r,"morphTargetInfluences",c)}l.getUniforms().setValue(r,"morphTargetsTexture",f.texture,e),l.getUniforms().setValue(r,"morphTargetsTextureSize",f.size)}return{update:s}}function DM(r,t,e,i,n){let s=new WeakMap;function a(c){let h=n.render.frame,u=c.geometry,f=t.get(c,u);if(s.get(f)!==h&&(t.update(f),s.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),s.get(c)!==h&&(e.update(c.instanceMatrix,r.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,r.ARRAY_BUFFER),s.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;s.get(d)!==h&&(d.update(),s.set(d,h))}return f}function o(){s=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),i.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var NM={[ef]:"LINEAR_TONE_MAPPING",[nf]:"REINHARD_TONE_MAPPING",[sf]:"CINEON_TONE_MAPPING",[rf]:"ACES_FILMIC_TONE_MAPPING",[of]:"AGX_TONE_MAPPING",[lf]:"NEUTRAL_TONE_MAPPING",[af]:"CUSTOM_TONE_MAPPING"};function UM(r,t,e,i,n,s){let a=new Ze(t,e,{type:r,depthBuffer:n,stencilBuffer:s,samples:i?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,l=null,c=null,h=new Yt;h.setAttribute("position",new wt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new wt([0,2,0,0,2,0],2));let u=new za({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new fe(h,u),d=new Tr(-1,1,1,-1,0,1),p=null,g=null,m=!1,v,_=null,S=[],y=!1,b=performance.now();this.setSize=function(M,x){a.setSize(M,x),o!==null&&o.setSize(M,x),l!==null&&l.setSize(M,x);for(let w=0;w<S.length;w++){let P=S[w];P.setSize&&P.setSize(M,x)}},this.setEffects=function(M){S=M,y=S.length>0&&S[0].isRenderPass===!0;let x=a.width,w=a.height;S.length>0&&o===null&&(o=new Ze(x,w,{type:yi,depthBuffer:!1,stencilBuffer:!1}),l=new Ze(x,w,{type:yi,depthBuffer:!1,stencilBuffer:!1}));let P=n===!0&&S.some(A=>A.needsDepthTexture===!0);P!==(a.depthTexture!==null)&&(P===!0&&c===null&&(c=new qn(x,w),s===!0&&(c.format=Nn,c.type=Ys)),a.dispose(),a.depthTexture=P?c:null,a.resolveDepthBuffer=P,a.storeMultisampledDepthBuffer=P);for(let A=0;A<S.length;A++){let C=S[A];C.setSize&&C.setSize(x,w),P&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(c)}},this.begin=function(M,x){if(m||M.toneMapping===Qi&&S.length===0)return!1;if(_=x,x!==null){let w=x.width,P=x.height;(a.width!==w||a.height!==P)&&this.setSize(w,P)}return y===!1&&M.setRenderTarget(a),v=M.toneMapping,M.toneMapping=Qi,!0},this.hasRenderPass=function(){return y},this.end=function(M){M.toneMapping=v,m=!0;let x=performance.now(),w=(x-b)/1e3;b=x;let P=a,A=o;for(let C=0;C<S.length;C++){let N=S[C];N.enabled!==!1&&(N.render(M,A,P,w),N.needsSwap!==!1&&(P=A,A=A===o?l:o))}if(p!==M.outputColorSpace||g!==M.toneMapping){p=M.outputColorSpace,g=M.toneMapping,u.defines={},ge.getTransfer(p)===Pe&&(u.defines.SRGB_TRANSFER="");let C=NM[g];C&&(u.defines[C]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=P.texture,M.setRenderTarget(_),M.render(f,d),_=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),l!==null&&l.dispose(),c!==null&&c.dispose(),h.dispose(),u.dispose()}}var Fv=new Qe,Ov=new qn(1,1),zv=new Ra(1),Bv=new dr,kv=new pr,Hv=new zs,mv=[],gv=[],vv=new Float32Array(16),xv=new Float32Array(9),_v=new Float32Array(4);function co(r,t,e){let i=r[0];if(i<=0||i>0)return r;let n=t*e,s=mv[n];if(s===void 0&&(s=new Float32Array(n),mv[n]=s),t!==0){i.toArray(s,0);for(let a=1,o=0;a!==t;++a)o+=e,r[a].toArray(s,o)}return s}function mi(r,t){if(r.length!==t.length)return!1;for(let e=0,i=r.length;e<i;e++)if(r[e]!==t[e])return!1;return!0}function gi(r,t){for(let e=0,i=t.length;e<i;e++)r[e]=t[e]}function Af(r,t){let e=gv[t];e===void 0&&(e=new Int32Array(t),gv[t]=e);for(let i=0;i!==t;++i)e[i]=r.allocateTextureUnit();return e}function FM(r,t){let e=this.cache;e[0]!==t&&(r.uniform1f(this.addr,t),e[0]=t)}function OM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(mi(e,t))return;r.uniform2fv(this.addr,t),gi(e,t)}}function zM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(r.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(mi(e,t))return;r.uniform3fv(this.addr,t),gi(e,t)}}function BM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(mi(e,t))return;r.uniform4fv(this.addr,t),gi(e,t)}}function kM(r,t){let e=this.cache,i=t.elements;if(i===void 0){if(mi(e,t))return;r.uniformMatrix2fv(this.addr,!1,t),gi(e,t)}else{if(mi(e,i))return;_v.set(i),r.uniformMatrix2fv(this.addr,!1,_v),gi(e,i)}}function HM(r,t){let e=this.cache,i=t.elements;if(i===void 0){if(mi(e,t))return;r.uniformMatrix3fv(this.addr,!1,t),gi(e,t)}else{if(mi(e,i))return;xv.set(i),r.uniformMatrix3fv(this.addr,!1,xv),gi(e,i)}}function GM(r,t){let e=this.cache,i=t.elements;if(i===void 0){if(mi(e,t))return;r.uniformMatrix4fv(this.addr,!1,t),gi(e,t)}else{if(mi(e,i))return;vv.set(i),r.uniformMatrix4fv(this.addr,!1,vv),gi(e,i)}}function VM(r,t){let e=this.cache;t=Number(t),e[0]!==t&&(r.uniform1i(this.addr,t),e[0]=t)}function WM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(mi(e,t))return;r.uniform2iv(this.addr,t),gi(e,t)}}function qM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(mi(e,t))return;r.uniform3iv(this.addr,t),gi(e,t)}}function XM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(mi(e,t))return;r.uniform4iv(this.addr,t),gi(e,t)}}function YM(r,t){let e=this.cache;e[0]!==t&&(r.uniform1ui(this.addr,t),e[0]=t)}function ZM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(r.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(mi(e,t))return;r.uniform2uiv(this.addr,t),gi(e,t)}}function KM(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(r.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(mi(e,t))return;r.uniform3uiv(this.addr,t),gi(e,t)}}function $M(r,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(r.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(mi(e,t))return;r.uniform4uiv(this.addr,t),gi(e,t)}}function Rf(r){return r.version===0&&(r.compareFunction=_f,r.needsUpdate=!0),r}function JM(r,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n);let s;this.type===r.SAMPLER_2D_SHADOW?s=Rf(Ov):s=Fv,e.setTexture2D(t||s,n)}function jM(r,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),e.setTexture3D(t||kv,n)}function QM(r,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n);let s;this.type===r.SAMPLER_CUBE_SHADOW?s=Rf(zv):s=Hv,e.setTextureCube(t||s,n)}function tb(r,t,e){let i=this.cache,n=e.allocateTextureUnit();i[0]!==n&&(r.uniform1i(this.addr,n),i[0]=n),e.setTexture2DArray(t||Bv,n)}function eb(r){switch(r){case 5126:return FM;case 35664:return OM;case 35665:return zM;case 35666:return BM;case 35674:return kM;case 35675:return HM;case 35676:return GM;case 5124:case 35670:return VM;case 35667:case 35671:return WM;case 35668:case 35672:return qM;case 35669:case 35673:return XM;case 5125:return YM;case 36294:return ZM;case 36295:return KM;case 36296:return $M;case 35678:case 36198:case 36298:case 36306:case 35682:return JM;case 35679:case 36299:case 36307:return jM;case 35680:case 36300:case 36308:case 36293:return QM;case 36289:case 36303:case 36311:case 36292:return tb}}function ib(r,t){r.uniform1fv(this.addr,t)}function nb(r,t){let e=co(t,this.size,2);r.uniform2fv(this.addr,e)}function sb(r,t){let e=co(t,this.size,3);r.uniform3fv(this.addr,e)}function rb(r,t){let e=co(t,this.size,4);r.uniform4fv(this.addr,e)}function ab(r,t){let e=co(t,this.size,4);r.uniformMatrix2fv(this.addr,!1,e)}function ob(r,t){let e=co(t,this.size,9);r.uniformMatrix3fv(this.addr,!1,e)}function lb(r,t){let e=co(t,this.size,16);r.uniformMatrix4fv(this.addr,!1,e)}function cb(r,t){r.uniform1iv(this.addr,t)}function hb(r,t){r.uniform2iv(this.addr,t)}function ub(r,t){r.uniform3iv(this.addr,t)}function fb(r,t){r.uniform4iv(this.addr,t)}function db(r,t){r.uniform1uiv(this.addr,t)}function pb(r,t){r.uniform2uiv(this.addr,t)}function mb(r,t){r.uniform3uiv(this.addr,t)}function gb(r,t){r.uniform4uiv(this.addr,t)}function vb(r,t,e){let i=this.cache,n=t.length,s=Af(e,n);mi(i,s)||(r.uniform1iv(this.addr,s),gi(i,s));let a;this.type===r.SAMPLER_2D_SHADOW?a=Rf(Ov):a=Fv;for(let o=0;o!==n;++o)e.setTexture2D(t[o]||a,s[o])}function xb(r,t,e){let i=this.cache,n=t.length,s=Af(e,n);mi(i,s)||(r.uniform1iv(this.addr,s),gi(i,s));for(let a=0;a!==n;++a)e.setTexture3D(t[a]||kv,s[a])}function _b(r,t,e){let i=this.cache,n=t.length,s=Af(e,n);mi(i,s)||(r.uniform1iv(this.addr,s),gi(i,s));let a;this.type===r.SAMPLER_CUBE_SHADOW?a=Rf(zv):a=Hv;for(let o=0;o!==n;++o)e.setTextureCube(t[o]||a,s[o])}function yb(r,t,e){let i=this.cache,n=t.length,s=Af(e,n);mi(i,s)||(r.uniform1iv(this.addr,s),gi(i,s));for(let a=0;a!==n;++a)e.setTexture2DArray(t[a]||Bv,s[a])}function Sb(r){switch(r){case 5126:return ib;case 35664:return nb;case 35665:return sb;case 35666:return rb;case 35674:return ab;case 35675:return ob;case 35676:return lb;case 5124:case 35670:return cb;case 35667:case 35671:return hb;case 35668:case 35672:return ub;case 35669:case 35673:return fb;case 5125:return db;case 36294:return pb;case 36295:return mb;case 36296:return gb;case 35678:case 36198:case 36298:case 36306:case 35682:return vb;case 35679:case 36299:case 36307:return xb;case 35680:case 36300:case 36308:case 36293:return _b;case 36289:case 36303:case 36311:case 36292:return yb}}var Wp=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.setValue=eb(e.type)}},qp=class{constructor(t,e,i){this.id=t,this.addr=i,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Sb(e.type)}},Xp=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,i){let n=this.seq;for(let s=0,a=n.length;s!==a;++s){let o=n[s];o.setValue(t,e[o.id],i)}}},Hp=/(\w+)(\])?(\[|\.)?/g;function yv(r,t){r.seq.push(t),r.map[t.id]=t}function Mb(r,t,e){let i=r.name,n=i.length;for(Hp.lastIndex=0;;){let s=Hp.exec(i),a=Hp.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o=o|0),c===void 0||c==="["&&a+2===n){yv(e,c===void 0?new Wp(o,r,t):new qp(o,r,t));break}else{let u=e.map[o];u===void 0&&(u=new Xp(o),yv(e,u)),e=u}}}var ao=class{constructor(t,e){this.seq=[],this.map={};let i=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<i;++a){let o=t.getActiveUniform(e,a),l=t.getUniformLocation(e,o.name);Mb(o,l,this)}let n=[],s=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?n.push(a):s.push(a);n.length>0&&(this.seq=n.concat(s))}setValue(t,e,i,n){let s=this.map[e];s!==void 0&&s.setValue(t,i,n)}setOptional(t,e,i){let n=e[i];n!==void 0&&this.setValue(t,i,n)}static upload(t,e,i,n){for(let s=0,a=e.length;s!==a;++s){let o=e[s],l=i[o.id];l.needsUpdate!==!1&&o.setValue(t,l.value,n)}}static seqWithValue(t,e){let i=[];for(let n=0,s=t.length;n!==s;++n){let a=t[n];a.id in e&&i.push(a)}return i}};function Sv(r,t,e){let i=r.createShader(t);return r.shaderSource(i,e),r.compileShader(i),i}var bb=37297,wb=0;function Tb(r,t){let e=r.split(`
`),i=[],n=Math.max(t-6,0),s=Math.min(t+6,e.length);for(let a=n;a<s;a++){let o=a+1;i.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return i.join(`
`)}var Mv=new ne;function Eb(r){ge._getMatrix(Mv,ge.workingColorSpace,r);let t=`mat3( ${Mv.elements.map(e=>e.toFixed(4))} )`;switch(ge.getTransfer(r)){case xa:return[t,"LinearTransferOETF"];case Pe:return[t,"sRGBTransferOETF"];default:return St("WebGLProgram: Unsupported color space: ",r),[t,"LinearTransferOETF"]}}function bv(r,t,e){let i=r.getShaderParameter(t,r.COMPILE_STATUS),s=(r.getShaderInfoLog(t)||"").trim();if(i&&s==="")return"";let a=/ERROR: 0:(\d+)/.exec(s);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+s+`

`+Tb(r.getShaderSource(t),o)}else return s}function Ab(r,t){let e=Eb(t);return[`vec4 ${r}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Rb={[ef]:"Linear",[nf]:"Reinhard",[sf]:"Cineon",[rf]:"ACESFilmic",[of]:"AgX",[lf]:"Neutral",[af]:"Custom"};function Cb(r,t){let e=Rb[t];return e===void 0?(St("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+r+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+r+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var wf=new I;function Ib(){ge.getLuminanceCoefficients(wf);let r=wf.x.toFixed(4),t=wf.y.toFixed(4),e=wf.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${r}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Pb(r){return[r.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",r.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Fc).join(`
`)}function Lb(r){let t=[];for(let e in r){let i=r[e];i!==!1&&t.push("#define "+e+" "+i)}return t.join(`
`)}function Db(r,t){let e={},i=r.getProgramParameter(t,r.ACTIVE_ATTRIBUTES);for(let n=0;n<i;n++){let s=r.getActiveAttrib(t,n),a=s.name,o=1;s.type===r.FLOAT_MAT2&&(o=2),s.type===r.FLOAT_MAT3&&(o=3),s.type===r.FLOAT_MAT4&&(o=4),e[a]={type:s.type,location:r.getAttribLocation(t,a),locationSize:o}}return e}function Fc(r){return r!==""}function wv(r,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return r.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Tv(r,t){return r.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Nb=/^[ \t]*#include +<([\w\d./]+)>/gm;function Yp(r){return r.replace(Nb,Ub)}function Ub(r,t){let e=he[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Yp(e)}var Fb=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Ev(r){return r.replace(Fb,Ob)}function Ob(r,t,e,i){let n="";for(let s=parseInt(t);s<parseInt(e);s++)n+=i.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return n}function Av(r){let t=`precision ${r.precision} float;
	precision ${r.precision} int;
	precision ${r.precision} sampler2D;
	precision ${r.precision} samplerCube;
	precision ${r.precision} sampler3D;
	precision ${r.precision} sampler2DArray;
	precision ${r.precision} sampler2DShadow;
	precision ${r.precision} samplerCubeShadow;
	precision ${r.precision} sampler2DArrayShadow;
	precision ${r.precision} isampler2D;
	precision ${r.precision} isampler3D;
	precision ${r.precision} isamplerCube;
	precision ${r.precision} isampler2DArray;
	precision ${r.precision} usampler2D;
	precision ${r.precision} usampler3D;
	precision ${r.precision} usamplerCube;
	precision ${r.precision} usampler2DArray;
	`;return r.precision==="highp"?t+=`
#define HIGH_PRECISION`:r.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:r.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var zb={[Ws]:"SHADOWMAP_TYPE_PCF",[Rr]:"SHADOWMAP_TYPE_VSM"};function Bb(r){return zb[r.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var kb={[Kn]:"ENVMAP_MODE_REFRACTION"};function Hb(r){return r.envMap===!1?"ENVMAP_MODE_REFLECTION":kb[r.envMapMode]||"ENVMAP_MODE_REFLECTION"}var Gb={[Ja]:"ENVMAP_BLENDING_MULTIPLY",[fp]:"ENVMAP_BLENDING_MIX",[dp]:"ENVMAP_BLENDING_ADD"};function Vb(r){return r.envMap===!1?"ENVMAP_BLENDING_NONE":Gb[r.combine]||"ENVMAP_BLENDING_NONE"}function Wb(r,t,e,i){let n=r.getContext(),s=e.defines,a=e.vertexShader,o=e.fragmentShader,l=Bb(e),c=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=Hb(e),u=Vb(e),f=Pb(e),d=Lb(s),p=n.createProgram(),g,m,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Fc).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(Fc).join(`
`),m.length>0&&(m+=`
`)):(g=[Av(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Fc).join(`
`),m=[Av(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+c:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+l:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Qi?"#define TONE_MAPPING":"",e.toneMapping!==Qi?he.tonemapping_pars_fragment:"",e.toneMapping!==Qi?Cb("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",he.colorspace_pars_fragment,Ab("linearToOutputTexel",e.outputColorSpace),Ib(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Fc).join(`
`)),a=Yp(a),a=wv(a,e),a=Tv(a,e),o=Yp(o),o=wv(o,e),o=Tv(o,e),a=Ev(a),o=Ev(o),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===yf?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===yf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=v+g+a,S=v+m+o,y=Sv(n,n.VERTEX_SHADER,_),b=Sv(n,n.FRAGMENT_SHADER,S);n.attachShader(p,y),n.attachShader(p,b),e.index0AttributeName!==void 0?n.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&n.bindAttribLocation(p,0,"position"),n.linkProgram(p);function M(A){if(r.debug.checkShaderErrors){let C=n.getProgramInfoLog(p)||"",N=n.getShaderInfoLog(y)||"",U=n.getShaderInfoLog(b)||"",O=C.trim(),G=N.trim(),q=U.trim(),k=!0,Q=!0;if(n.getProgramParameter(p,n.LINK_STATUS)===!1)if(k=!1,typeof r.debug.onShaderError=="function")r.debug.onShaderError(n,p,y,b);else{let V=bv(n,y,"vertex"),tt=bv(n,b,"fragment");Ot("WebGLProgram: Shader Error "+n.getError()+" - VALIDATE_STATUS "+n.getProgramParameter(p,n.VALIDATE_STATUS)+`

Material Name: `+A.name+`
Material Type: `+A.type+`

Program Info Log: `+O+`
`+V+`
`+tt)}else O!==""?St("WebGLProgram: Program Info Log:",O):(G===""||q==="")&&(Q=!1);Q&&(A.diagnostics={runnable:k,programLog:O,vertexShader:{log:G,prefix:g},fragmentShader:{log:q,prefix:m}})}n.deleteShader(y),n.deleteShader(b),x=new ao(n,p),w=Db(n,p)}let x;this.getUniforms=function(){return x===void 0&&M(this),x};let w;this.getAttributes=function(){return w===void 0&&M(this),w};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=n.getProgramParameter(p,bb)),P},this.destroy=function(){i.releaseStatesOfProgram(this),n.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=wb++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=y,this.fragmentShader=b,this}var qb=0,Zp=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,i){let n=this._getShaderCacheForMaterial(t);return n.has(e)===!1&&(n.add(e),e.usedTimes++),n.has(i)===!1&&(n.add(i),i.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let i of e)i.usedTimes--,i.usedTimes===0&&this.shaderCache.delete(i.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,i=e.get(t);return i===void 0&&(i=new Set,e.set(t,i)),i}_getShaderStage(t){let e=this.shaderCache,i=e.get(t);return i===void 0&&(i=new Kp(t),e.set(t,i)),i}},Kp=class{constructor(t){this.id=qb++,this.code=t,this.usedTimes=0}};function Xb(r){return r===ms||r===so||r===ro}function Yb(r,t,e,i,n,s){let a=new mr,o=new Zp,l=new Set,c=[],h=new Map,u=i.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return l.add(x),x===0?"uv":`uv${x}`}function p(x,w,P,A,C,N){let U=A.fog,O=C.geometry,G=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?A.environment:null,q=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,k=t.get(x.envMap||G,q),Q=f[x.type],V=i.precision;x.precision!==null&&(V=i.getMaxPrecision(x.precision),V!==x.precision&&St("WebGLProgram.getParameters:",x.precision,"not supported, using",V,"instead."));let tt=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,ut=tt!==void 0?tt.length:0,Et=0;O.morphAttributes.position!==void 0&&(Et=1),O.morphAttributes.normal!==void 0&&(Et=2),O.morphAttributes.color!==void 0&&(Et=3);let Kt,Y,ft,Rt;if(Q){let bt=Un[Q];Kt=bt.vertexShader,Y=bt.fragmentShader}else{Kt=x.vertexShader,Y=x.fragmentShader;let bt=o.getVertexShaderStage(x),ue=o.getFragmentShaderStage(x);o.update(x,bt,ue),ft=bt.id,Rt=ue.id}let kt=r.getRenderTarget(),xt=r.state.buffers.depth.getReversed(),Gt=C.isInstancedMesh===!0,ze=C.isBatchedMesh===!0,qt=!!x.map,le=!!x.matcap,xe=!!k,et=xe&&k.isPMREMTexture===!0,dt=!!x.aoMap,ot=!!x.lightMap,It=!!x.bumpMap&&x.wireframe===!1,_t=!!x.normalMap,oe=!!x.displacementMap,Ht=!!x.emissiveMap,de=!!x.metalnessMap,_e=!!x.roughnessMap,Ce=x.anisotropy>0,F=x.clearcoat>0,ni=x.diffuseRoughness>0,pe=x.dispersion>0,Be=x.retroreflectivity>0,ct=x.iridescence>0,$e=x.sheen>0,$t=x.transmission>0,ie=Ce&&!!x.anisotropyMap,R=F&&!!x.clearcoatMap,T=F&&!!x.clearcoatNormalMap,z=F&&!!x.clearcoatRoughnessMap,it=ni&&!!x.diffuseRoughnessMap,j=ct&&!!x.iridescenceMap,ht=ct&&!!x.iridescenceThicknessMap,mt=$e&&!!x.sheenColorMap,Z=$e&&!!x.sheenRoughnessMap,K=!!x.specularMap,pt=!!x.specularColorMap,Lt=!!x.specularIntensityMap,L=$t&&!!x.transmissionMap,X=$t&&!!x.thicknessMap,nt=!!x.gradientMap,at=!!x.alphaMap,yt=x.alphaTest>0,Mt=!!x.alphaHash,te=!!x.extensions,st=Qi;x.toneMapped&&(kt===null||kt.isXRRenderTarget===!0)&&(st=r.toneMapping);let ce=et?k.isCompressedCubeTexture?k.image[0].mipmaps:k.mipmaps:null,Bt={shaderID:Q,shaderType:x.type,shaderName:x.name,vertexShader:Kt,fragmentShader:Y,defines:x.defines,customVertexShaderID:ft,customFragmentShaderID:Rt,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:V,batching:ze,batchingColor:ze&&C._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&C.instanceColor!==null,instancingMorph:Gt&&C.morphTexture!==null,outputColorSpace:kt===null?r.outputColorSpace:kt.isXRRenderTarget===!0?kt.texture.colorSpace:ge.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:qt,matcap:le,envMap:xe,envMapMode:xe&&k.mapping,envMapPMREM:et,envMapMaxLod:et?ce.length-1:null,envMapSize:et?ce[0].width:null,aoMap:dt,lightMap:ot,bumpMap:It,normalMap:_t,displacementMap:oe,emissiveMap:Ht,normalMapObjectSpace:_t&&x.normalMapType===_p,normalMapTangentSpace:_t&&x.normalMapType===$n,packedNormalMap:_t&&x.normalMapType===$n&&Xb(x.normalMap.format),metalnessMap:de,roughnessMap:_e,anisotropy:Ce,anisotropyMap:ie,clearcoat:F,clearcoatMap:R,clearcoatNormalMap:T,clearcoatRoughnessMap:z,diffuseRoughness:ni,diffuseRoughnessMap:it,dispersion:pe,retroreflection:Be,iridescence:ct,iridescenceMap:j,iridescenceThicknessMap:ht,sheen:$e,sheenColorMap:mt,sheenRoughnessMap:Z,specularMap:K,specularColorMap:pt,specularIntensityMap:Lt,transmission:$t,transmissionMap:L,thicknessMap:X,gradientMap:nt,opaque:x.transparent===!1&&x.blending===ps&&x.alphaToCoverage===!1,alphaMap:at,alphaTest:yt,alphaHash:Mt,combine:x.combine,mapUv:qt&&d(x.map.channel),aoMapUv:dt&&d(x.aoMap.channel),lightMapUv:ot&&d(x.lightMap.channel),bumpMapUv:It&&d(x.bumpMap.channel),normalMapUv:_t&&d(x.normalMap.channel),displacementMapUv:oe&&d(x.displacementMap.channel),emissiveMapUv:Ht&&d(x.emissiveMap.channel),metalnessMapUv:de&&d(x.metalnessMap.channel),roughnessMapUv:_e&&d(x.roughnessMap.channel),anisotropyMapUv:ie&&d(x.anisotropyMap.channel),clearcoatMapUv:R&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:T&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:z&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:j&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:ht&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:mt&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:Z&&d(x.sheenRoughnessMap.channel),specularMapUv:K&&d(x.specularMap.channel),specularColorMapUv:pt&&d(x.specularColorMap.channel),specularIntensityMapUv:Lt&&d(x.specularIntensityMap.channel),transmissionMapUv:L&&d(x.transmissionMap.channel),thicknessMapUv:X&&d(x.thicknessMap.channel),alphaMapUv:at&&d(x.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(_t||Ce),vertexNormals:!!O.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:C.isPoints===!0&&!!O.attributes.uv&&(qt||at),fog:!!U,useFog:x.fog===!0,fogExp2:!!U&&U.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||O.attributes.normal===void 0&&_t===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:xt,skinning:C.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:ut,morphTextureStride:Et,numSunLights:w.sun.length,numDirLights:w.directional.length,numPointLights:w.point.length,numSpotLights:w.spot.length,numSpotLightMaps:w.spotLightMap.length,numRectAreaLights:w.rectArea.length,numHemiLights:w.hemi.length,numSunLightShadows:w.sunShadowMap.length,numDirLightShadows:w.directionalShadowMap.length,numPointLightShadows:w.pointShadowMap.length,numSpotLightShadows:w.spotShadowMap.length,numSpotLightShadowsWithMaps:w.numSpotLightShadowsWithMaps,numLightProbeGrids:N.filter(bt=>bt.texture!==null).length,numClippingPlanes:s.numPlanes,numClipIntersection:s.numIntersection,dithering:x.dithering,shadowMapEnabled:r.shadowMap.enabled&&P.length>0,shadowMapType:r.shadowMap.type,toneMapping:st,decodeVideoTexture:qt&&x.map.isVideoTexture===!0&&ge.getTransfer(x.map.colorSpace)===Pe,decodeVideoTextureEmissive:Ht&&x.emissiveMap.isVideoTexture===!0&&ge.getTransfer(x.emissiveMap.colorSpace)===Pe,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===pi,flipSided:x.side===hi,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:te&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(te&&x.extensions.multiDraw===!0||ze)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return Bt.vertexUv1s=l.has(1),Bt.vertexUv2s=l.has(2),Bt.vertexUv3s=l.has(3),l.clear(),Bt}function g(x){let w=[];if(x.shaderID?w.push(x.shaderID):(w.push(x.customVertexShaderID),w.push(x.customFragmentShaderID)),x.defines!==void 0)for(let P in x.defines)w.push(P),w.push(x.defines[P]);return x.isRawShaderMaterial===!1&&(m(w,x),v(w,x)),w.push(x.customProgramCacheKey),w.join()}function m(x,w){x.push(w.precision),x.push(w.outputColorSpace),x.push(w.envMapMode),x.push(w.envMapPMREM),x.push(w.envMapMaxLod),x.push(w.envMapSize),x.push(w.mapUv),x.push(w.alphaMapUv),x.push(w.lightMapUv),x.push(w.aoMapUv),x.push(w.bumpMapUv),x.push(w.normalMapUv),x.push(w.displacementMapUv),x.push(w.emissiveMapUv),x.push(w.metalnessMapUv),x.push(w.roughnessMapUv),x.push(w.anisotropyMapUv),x.push(w.clearcoatMapUv),x.push(w.clearcoatNormalMapUv),x.push(w.clearcoatRoughnessMapUv),x.push(w.diffuseRoughnessMapUv),x.push(w.iridescenceMapUv),x.push(w.iridescenceThicknessMapUv),x.push(w.sheenColorMapUv),x.push(w.sheenRoughnessMapUv),x.push(w.specularMapUv),x.push(w.specularColorMapUv),x.push(w.specularIntensityMapUv),x.push(w.transmissionMapUv),x.push(w.thicknessMapUv),x.push(w.combine),x.push(w.fogExp2),x.push(w.sizeAttenuation),x.push(w.morphTargetsCount),x.push(w.numSunLights),x.push(w.numDirLights),x.push(w.numPointLights),x.push(w.numSpotLights),x.push(w.numSpotLightMaps),x.push(w.numHemiLights),x.push(w.numRectAreaLights),x.push(w.numSunLightShadows),x.push(w.numDirLightShadows),x.push(w.numPointLightShadows),x.push(w.numSpotLightShadows),x.push(w.numSpotLightShadowsWithMaps),x.push(w.numLightProbeGrids),x.push(w.shadowMapType),x.push(w.toneMapping),x.push(w.numClippingPlanes),x.push(w.numClipIntersection),x.push(w.depthPacking)}function v(x,w){a.disableAll(),w.instancing&&a.enable(0),w.instancingColor&&a.enable(1),w.instancingMorph&&a.enable(2),w.matcap&&a.enable(3),w.envMap&&a.enable(4),w.normalMapObjectSpace&&a.enable(5),w.normalMapTangentSpace&&a.enable(6),w.clearcoat&&a.enable(7),w.iridescence&&a.enable(8),w.alphaTest&&a.enable(9),w.vertexColors&&a.enable(10),w.vertexAlphas&&a.enable(11),w.vertexUv1s&&a.enable(12),w.vertexUv2s&&a.enable(13),w.vertexUv3s&&a.enable(14),w.vertexTangents&&a.enable(15),w.anisotropy&&a.enable(16),w.alphaHash&&a.enable(17),w.batching&&a.enable(18),w.dispersion&&a.enable(19),w.retroreflection&&a.enable(24),w.diffuseRoughness&&a.enable(25),w.batchingColor&&a.enable(20),w.gradientMap&&a.enable(21),w.packedNormalMap&&a.enable(22),w.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),w.fog&&a.enable(0),w.useFog&&a.enable(1),w.flatShading&&a.enable(2),w.logarithmicDepthBuffer&&a.enable(3),w.reversedDepthBuffer&&a.enable(4),w.skinning&&a.enable(5),w.morphTargets&&a.enable(6),w.morphNormals&&a.enable(7),w.morphColors&&a.enable(8),w.premultipliedAlpha&&a.enable(9),w.shadowMapEnabled&&a.enable(10),w.doubleSided&&a.enable(11),w.flipSided&&a.enable(12),w.useDepthPacking&&a.enable(13),w.dithering&&a.enable(14),w.transmission&&a.enable(15),w.sheen&&a.enable(16),w.opaque&&a.enable(17),w.pointsUvs&&a.enable(18),w.decodeVideoTexture&&a.enable(19),w.decodeVideoTextureEmissive&&a.enable(20),w.alphaToCoverage&&a.enable(21),w.numLightProbeGrids>0&&a.enable(22),w.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function _(x){let w=f[x.type],P;if(w){let A=Un[w];P=Lp.clone(A.uniforms)}else P=x.uniforms;return P}function S(x,w){let P=h.get(w);return P!==void 0?++P.usedTimes:(P=new Wb(r,w,x,n),c.push(P),h.set(w,P)),P}function y(x){if(--x.usedTimes===0){let w=c.indexOf(x);c[w]=c[c.length-1],c.pop(),h.delete(x.cacheKey),x.destroy()}}function b(x){o.remove(x)}function M(){o.dispose()}return{getParameters:p,getProgramCacheKey:g,getUniforms:_,acquireProgram:S,releaseProgram:y,releaseShaderCache:b,programs:c,dispose:M}}function Zb(){let r=new WeakMap;function t(a){return r.has(a)}function e(a){let o=r.get(a);return o===void 0&&(o={},r.set(a,o)),o}function i(a){r.delete(a)}function n(a,o,l){r.get(a)[o]=l}function s(){r=new WeakMap}return{has:t,get:e,remove:i,update:n,dispose:s}}function Kb(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.material.id!==t.material.id?r.material.id-t.material.id:r.materialVariant!==t.materialVariant?r.materialVariant-t.materialVariant:r.z!==t.z?r.z-t.z:r.id-t.id}function Rv(r,t){return r.groupOrder!==t.groupOrder?r.groupOrder-t.groupOrder:r.renderOrder!==t.renderOrder?r.renderOrder-t.renderOrder:r.z!==t.z?t.z-r.z:r.id-t.id}function Cv(){let r=[],t=0,e=[],i=[],n=[];function s(){t=0,e.length=0,i.length=0,n.length=0}function a(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function o(f,d,p,g,m,v){let _=r[t];return _===void 0?(_={id:f.id,object:f,geometry:d,material:p,materialVariant:a(f),groupOrder:g,renderOrder:f.renderOrder,z:m,group:v},r[t]=_):(_.id=f.id,_.object=f,_.geometry=d,_.material=p,_.materialVariant=a(f),_.groupOrder=g,_.renderOrder=f.renderOrder,_.z=m,_.group=v),t++,_}function l(f,d,p,g,m,v,_){_.reversedDepth===!0&&(m=-m);let S=o(f,d,p,g,m,v);p.transmission>0?i.push(S):p.transparent===!0?n.push(S):e.push(S)}function c(f,d,p,g,m,v){let _=o(f,d,p,g,m,v);p.transmission>0?i.unshift(_):p.transparent===!0?n.unshift(_):e.unshift(_)}function h(f,d){e.length>1&&e.sort(f||Kb),i.length>1&&i.sort(d||Rv),n.length>1&&n.sort(d||Rv)}function u(){for(let f=t,d=r.length;f<d;f++){let p=r[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:i,transparent:n,init:s,push:l,unshift:c,finish:u,sort:h}}function $b(){let r=new WeakMap;function t(i,n){let s=r.get(i),a;return s===void 0?(a=new Cv,r.set(i,[a])):n>=s.length?(a=new Cv,s.push(a)):a=s[n],a}function e(){r=new WeakMap}return{get:t,dispose:e}}function Jb(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new I,color:new lt};break;case"SpotLight":e={position:new I,direction:new I,color:new lt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new lt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new lt,groundColor:new lt};break;case"RectAreaLight":e={color:new lt,position:new I,halfWidth:new I,halfHeight:new I};break}return r[t.id]=e,e}}}function jb(){let r={};return{get:function(t){if(r[t.id]!==void 0)return r[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new J,shadowCameraNear:1,shadowCameraFar:1e3};break}return r[t.id]=e,e}}}var Qb=0;function tw(r,t){return(t.castShadow?2:0)-(r.castShadow?2:0)+(t.map?1:0)-(r.map?1:0)}function ew(r){let t=new Jb,e=jb(),i={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},n=new I,s=new Jt,a=new Jt;function o(c){let h=0,u=0,f=0,d=0,p=0,g=0,m=0,v=0,_=0,S=0,y=0,b=0,M=0,x=0,w=0,P=0;c.sort(tw);for(let C=0,N=c.length;C<N;C++){let U=c[C],O=U.color,G=U.intensity,q=U.distance,k=null;if(U.shadow&&U.shadow.map&&(U.shadow.map.texture.format===ms?k=U.shadow.map.texture:k=U.shadow.map.depthTexture||U.shadow.map.texture),U.isAmbientLight)h+=O.r*G,u+=O.g*G,f+=O.b*G;else if(U.isSunLight){let Q=t.get(U);if(Q.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let V=U.shadow,tt=e.get(U);tt.shadowIntensity=V.intensity,tt.shadowBias=V.bias,tt.shadowNormalBias=V.normalBias,tt.shadowRadius=V.radius,tt.shadowMapSize.copy(V.mapSize).multiply(V.getFrameExtents()),i.sunShadow[p]=tt,i.sunShadowMap[p]=k;let ut=V.getViewportCount();for(let Et=0;Et<ut;Et++)i.sunShadowMatrix[g+Et]=V.getMatrix(Et),i.sunShadowCascade[g+Et]=V._cascadeData[Et];g+=ut,p++}i.sun[d]=Q,d++}else if(U.isDirectionalLight){let Q=t.get(U);if(Q.color.copy(U.color).multiplyScalar(U.intensity),U.castShadow){let V=U.shadow,tt=e.get(U);tt.shadowIntensity=V.intensity,tt.shadowBias=V.bias,tt.shadowNormalBias=V.normalBias,tt.shadowRadius=V.radius,tt.shadowMapSize=V.mapSize,i.directionalShadow[m]=tt,i.directionalShadowMap[m]=k,i.directionalShadowMatrix[m]=U.shadow.matrix,b++}i.directional[m]=Q,m++}else if(U.isSpotLight){let Q=t.get(U);Q.position.setFromMatrixPosition(U.matrixWorld),Q.color.copy(O).multiplyScalar(G),Q.distance=q,Q.coneCos=Math.cos(U.angle),Q.penumbraCos=Math.cos(U.angle*(1-U.penumbra)),Q.decay=U.decay,i.spot[_]=Q;let V=U.shadow;if(U.map&&(i.spotLightMap[w]=U.map,w++,V.updateMatrices(U),U.castShadow&&P++),i.spotLightMatrix[_]=V.matrix,U.castShadow){let tt=e.get(U);tt.shadowIntensity=V.intensity,tt.shadowBias=V.bias,tt.shadowNormalBias=V.normalBias,tt.shadowRadius=V.radius,tt.shadowMapSize=V.mapSize,i.spotShadow[_]=tt,i.spotShadowMap[_]=k,x++}_++}else if(U.isRectAreaLight){let Q=t.get(U);Q.color.copy(O).multiplyScalar(G),Q.halfWidth.set(U.width*.5,0,0),Q.halfHeight.set(0,U.height*.5,0),i.rectArea[S]=Q,S++}else if(U.isPointLight){let Q=t.get(U);if(Q.color.copy(U.color).multiplyScalar(U.intensity),Q.distance=U.distance,Q.decay=U.decay,U.castShadow){let V=U.shadow,tt=e.get(U);tt.shadowIntensity=V.intensity,tt.shadowBias=V.bias,tt.shadowNormalBias=V.normalBias,tt.shadowRadius=V.radius,tt.shadowMapSize=V.mapSize,tt.shadowCameraNear=V.camera.near,tt.shadowCameraFar=V.camera.far,i.pointShadow[v]=tt,i.pointShadowMap[v]=k,i.pointShadowMatrix[v]=U.shadow.matrix,M++}i.point[v]=Q,v++}else if(U.isHemisphereLight){let Q=t.get(U);Q.skyColor.copy(U.color).multiplyScalar(G),Q.groundColor.copy(U.groundColor).multiplyScalar(G),i.hemi[y]=Q,y++}}S>0&&(r.has("OES_texture_float_linear")===!0?(i.rectAreaLTC1=Tt.LTC_FLOAT_1,i.rectAreaLTC2=Tt.LTC_FLOAT_2):(i.rectAreaLTC1=Tt.LTC_HALF_1,i.rectAreaLTC2=Tt.LTC_HALF_2)),i.ambient[0]=h,i.ambient[1]=u,i.ambient[2]=f;let A=i.hash;(A.sunLength!==d||A.directionalLength!==m||A.pointLength!==v||A.spotLength!==_||A.rectAreaLength!==S||A.hemiLength!==y||A.numSunShadows!==p||A.numDirectionalShadows!==b||A.numPointShadows!==M||A.numSpotShadows!==x||A.numSpotMaps!==w)&&(i.sun.length=d,i.directional.length=m,i.spot.length=_,i.rectArea.length=S,i.point.length=v,i.hemi.length=y,i.sunShadow.length=p,i.sunShadowMap.length=p,i.sunShadowMatrix.length=g,i.sunShadowCascade.length=g,i.directionalShadow.length=b,i.directionalShadowMap.length=b,i.directionalShadowMatrix.length=b,i.pointShadow.length=M,i.pointShadowMap.length=M,i.pointShadowMatrix.length=M,i.spotShadow.length=x,i.spotShadowMap.length=x,i.spotLightMatrix.length=x+w-P,i.spotLightMap.length=w,i.numSpotLightShadowsWithMaps=P,A.sunLength=d,A.directionalLength=m,A.pointLength=v,A.spotLength=_,A.rectAreaLength=S,A.hemiLength=y,A.numSunShadows=p,A.numDirectionalShadows=b,A.numPointShadows=M,A.numSpotShadows=x,A.numSpotMaps=w,i.version=Qb++)}function l(c,h){let u=0,f=0,d=0,p=0,g=0,m=0,v=h.matrixWorldInverse;for(let _=0,S=c.length;_<S;_++){let y=c[_];if(y.isSunLight){let b=i.sun[u];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(v),u++}else if(y.isDirectionalLight){let b=i.directional[f];b.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(n),b.direction.transformDirection(v),f++}else if(y.isSpotLight){let b=i.spot[p];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(v),b.direction.setFromMatrixPosition(y.matrixWorld),n.setFromMatrixPosition(y.target.matrixWorld),b.direction.sub(n),b.direction.transformDirection(v),p++}else if(y.isRectAreaLight){let b=i.rectArea[g];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(v),a.identity(),s.copy(y.matrixWorld),s.premultiply(v),a.extractRotation(s),b.halfWidth.set(y.width*.5,0,0),b.halfHeight.set(0,y.height*.5,0),b.halfWidth.applyMatrix4(a),b.halfHeight.applyMatrix4(a),g++}else if(y.isPointLight){let b=i.point[d];b.position.setFromMatrixPosition(y.matrixWorld),b.position.applyMatrix4(v),d++}else if(y.isHemisphereLight){let b=i.hemi[m];b.direction.setFromMatrixPosition(y.matrixWorld),b.direction.transformDirection(v),m++}}}return{setup:o,setupView:l,state:i}}function Iv(r){let t=new ew(r),e=[],i=[],n=[];function s(u){h.camera=u,e.length=0,i.length=0,n.length=0}function a(u){u.isLightProbeGrid?n.push(u):e.push(u)}function o(u){i.push(u)}function l(){t.setup(e),n.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){t.setupView(e,u)}let h={lightsArray:e,shadowsArray:i,lightProbeGridArray:n,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:s,state:h,setupLights:l,setupLightsView:c,pushLight:a,pushShadow:o}}function iw(r){let t=new WeakMap;function e(n,s=0){let a=t.get(n),o;return a===void 0?(o=new Iv(r),t.set(n,[o])):s>=a.length?(o=new Iv(r),a.push(o)):o=a[s],o}function i(){t=new WeakMap}return{get:e,dispose:i}}var nw=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,sw=`uniform sampler2D shadow_pass;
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
}`,rw=[new I(1,0,0),new I(-1,0,0),new I(0,1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1)],aw=[new I(0,-1,0),new I(0,-1,0),new I(0,0,1),new I(0,0,-1),new I(0,-1,0),new I(0,-1,0)],Pv=new Jt,Uc=new I,Gp=new I;function ow(r,t,e){let i=new Wn,n=new J,s=new J,a=new ae,o=new Ba,l=new ka,c={},h=e.maxTextureSize,u={[Dn]:hi,[hi]:Dn,[pi]:pi},f=new Le({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new J},radius:{value:4}},vertexShader:nw,fragmentShader:sw}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Yt;p.setAttribute("position",new ve(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let g=new fe(p,f),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ws;let v=this.type;this.render=function(M,x,w){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;this.type===$d&&(St("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ws);let P=r.getRenderTarget(),A=r.getActiveCubeFace(),C=r.getActiveMipmapLevel(),N=r.state;N.setBlending(qs),N.buffers.depth.getReversed()===!0?N.buffers.color.setClear(0,0,0,0):N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let U=v!==this.type;U&&x.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(G=>G.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,G=M.length;O<G;O++){let q=M[O],k=q.shadow;if(k===void 0){St("WebGLShadowMap:",q,"has no shadow.");continue}if(k.autoUpdate===!1&&k.needsUpdate===!1)continue;n.copy(k.mapSize);let Q=k.getFrameExtents();n.multiply(Q),s.copy(k.mapSize),(n.x>h||n.y>h)&&(n.x>h&&(s.x=Math.floor(h/Q.x),n.x=s.x*Q.x,k.mapSize.x=s.x),n.y>h&&(s.y=Math.floor(h/Q.y),n.y=s.y*Q.y,k.mapSize.y=s.y));let V=r.state.buffers.depth.getReversed();if(k.camera._reversedDepth=V,k.map===null||U===!0){if(k.map!==null&&(k.map.depthTexture!==null&&(k.map.depthTexture.dispose(),k.map.depthTexture=null),k.map.dispose()),this.type===Rr){if(q.isPointLight){St("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}k.map=new Ze(n.x,n.y,{format:ms,type:yi,minFilter:Me,magFilter:Me,generateMipmaps:!1}),k.map.texture.name=q.name+".shadowMap",k.map.depthTexture=new qn(n.x,n.y,bi),k.map.depthTexture.name=q.name+".shadowMapDepth",k.map.depthTexture.format=En,k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=He,k.map.depthTexture.magFilter=He}else q.isPointLight?(k.map=new oo(n.x),k.map.depthTexture=new Ra(n.x,en)):(k.map=new Ze(n.x,n.y),k.map.depthTexture=new qn(n.x,n.y,en)),k.map.depthTexture.name=q.name+".shadowMap",k.map.depthTexture.format=En,this.type===Ws?(k.map.depthTexture.compareFunction=V?xf:vf,k.map.depthTexture.minFilter=Me,k.map.depthTexture.magFilter=Me):(k.map.depthTexture.compareFunction=null,k.map.depthTexture.minFilter=He,k.map.depthTexture.magFilter=He);k.camera.updateProjectionMatrix()}k.map.isWebGLCubeRenderTarget!==!0&&(k.map.width!==n.x||k.map.height!==n.y)&&k.map.setSize(n.x,n.y);let tt=k.map.isWebGLCubeRenderTarget?6:k.getViewportCount();q.isPointLight!==!0&&k.updateMatrices(q,w);let ut=(k.camera.layers.mask&4294967294)!==0?k.camera.layers:w.layers;for(let Et=0;Et<tt;Et++){let Kt=k.getCamera(Et);if(q.isPointLight){let Y=k.camera,ft=k.matrix,Rt=q.distance||Y.far;Rt!==Y.far&&(Y.far=Rt,Y.updateProjectionMatrix()),Uc.setFromMatrixPosition(q.matrixWorld),Y.position.copy(Uc),Gp.copy(Y.position),Gp.add(rw[Et]),Y.up.copy(aw[Et]),Y.lookAt(Gp),Y.updateMatrixWorld(),ft.makeTranslation(-Uc.x,-Uc.y,-Uc.z),Pv.multiplyMatrices(Y.projectionMatrix,Y.matrixWorldInverse),k._frustum.setFromProjectionMatrix(Pv,Y.coordinateSystem,Y.reversedDepth)}if(k.map.isWebGLCubeRenderTarget)r.setRenderTarget(k.map,Et),r.clear();else{Et===0&&(r.setRenderTarget(k.map),r.clear());let Y=k.getViewport(Et);a.set(s.x*Y.x,s.y*Y.y,s.x*Y.z,s.y*Y.w),N.viewport(a)}i=k.getFrustum(Et),y(x,w,Kt,q,ut,this.type)}k.isPointLightShadow!==!0&&this.type===Rr&&_(k,w),k.needsUpdate=!1}v=this.type,m.needsUpdate=!1,r.setRenderTarget(P,A,C)};function _(M,x){let w=t.update(g);f.defines.VSM_SAMPLES!==M.blurSamples&&(f.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null?M.mapPass=new Ze(n.x,n.y,{format:ms,type:yi}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),f.uniforms.shadow_pass.value=M.map.depthTexture,f.uniforms.resolution.value.set(M.map.width,M.map.height),f.uniforms.radius.value=M.radius,r.setRenderTarget(M.mapPass),r.clear(),r.renderBufferDirect(x,null,w,f,g,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,r.setRenderTarget(M.map),r.clear(),r.renderBufferDirect(x,null,w,d,g,null)}function S(M,x,w,P){let A=null,C=w.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(C!==void 0)A=C;else if(A=w.isPointLight===!0?l:o,r.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let N=A.uuid,U=x.uuid,O=c[N];O===void 0&&(O={},c[N]=O);let G=O[U];G===void 0&&(G=A.clone(),O[U]=G,x.addEventListener("dispose",b)),A=G}if(A.visible=x.visible,A.wireframe=x.wireframe,P===Rr?A.side=x.shadowSide!==null?x.shadowSide:x.side:A.side=x.shadowSide!==null?x.shadowSide:u[x.side],A.alphaMap=x.alphaMap,A.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,A.map=x.map,A.clipShadows=x.clipShadows,A.clippingPlanes=x.clippingPlanes,A.clipIntersection=x.clipIntersection,A.displacementMap=x.displacementMap,A.displacementScale=x.displacementScale,A.displacementBias=x.displacementBias,A.wireframeLinewidth=x.wireframeLinewidth,A.linewidth=x.linewidth,w.isPointLight===!0&&A.isMeshDistanceMaterial===!0){let N=r.properties.get(A);N.light=w}return A}function y(M,x,w,P,A,C){if(M.visible===!1)return;if(M.layers.test(A)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&C===Rr)&&(!M.frustumCulled||M.intersectsFrustum(i))){M.modelViewMatrix.multiplyMatrices(w.matrixWorldInverse,M.matrixWorld);let O=t.update(M),G=M.material;if(Array.isArray(G)){let q=O.groups;for(let k=0,Q=q.length;k<Q;k++){let V=q[k],tt=G[V.materialIndex];if(tt&&tt.visible){let ut=S(M,tt,P,C);M.onBeforeShadow(r,M,x,w,O,ut,V),r.renderBufferDirect(w,null,O,ut,M,V),M.onAfterShadow(r,M,x,w,O,ut,V)}}}else if(G.visible){let q=S(M,G,P,C);M.onBeforeShadow(r,M,x,w,O,q,null),r.renderBufferDirect(w,null,O,q,M,null),M.onAfterShadow(r,M,x,w,O,q,null)}}let U=M.children;for(let O=0,G=U.length;O<G;O++)y(U[O],x,w,P,A,C)}function b(M){M.target.removeEventListener("dispose",b);for(let w in c){let P=c[w],A=M.target.uuid;A in P&&(P[A].dispose(),delete P[A])}}}function lw(r,t){function e(){let L=!1,X=new ae,nt=null,at=new ae(0,0,0,0);return{setMask:function(yt){nt!==yt&&!L&&(r.colorMask(yt,yt,yt,yt),nt=yt)},setLocked:function(yt){L=yt},setClear:function(yt,Mt,te,st,ce){ce===!0&&(yt*=st,Mt*=st,te*=st),X.set(yt,Mt,te,st),at.equals(X)===!1&&(r.clearColor(yt,Mt,te,st),at.copy(X))},reset:function(){L=!1,nt=null,at.set(-1,0,0,0)}}}function i(){let L=!1,X=!1,nt=null,at=null,yt=null;return{setReversed:function(Mt){if(X!==Mt){let te=t.get("EXT_clip_control");Mt?te.clipControlEXT(te.LOWER_LEFT_EXT,te.ZERO_TO_ONE_EXT):te.clipControlEXT(te.LOWER_LEFT_EXT,te.NEGATIVE_ONE_TO_ONE_EXT),X=Mt;let st=yt;yt=null,this.setClear(st)}},getReversed:function(){return X},setTest:function(Mt){Mt?xt(r.DEPTH_TEST):Gt(r.DEPTH_TEST)},setMask:function(Mt){nt!==Mt&&!L&&(r.depthMask(Mt),nt=Mt)},setFunc:function(Mt){if(X&&(Mt=Qg[Mt]),at!==Mt){switch(Mt){case Do:r.depthFunc(r.NEVER);break;case No:r.depthFunc(r.ALWAYS);break;case Uo:r.depthFunc(r.LESS);break;case ur:r.depthFunc(r.LEQUAL);break;case Fo:r.depthFunc(r.EQUAL);break;case Oo:r.depthFunc(r.GEQUAL);break;case zo:r.depthFunc(r.GREATER);break;case Bo:r.depthFunc(r.NOTEQUAL);break;default:r.depthFunc(r.LEQUAL)}at=Mt}},setLocked:function(Mt){L=Mt},setClear:function(Mt){yt!==Mt&&(yt=Mt,X&&(Mt=1-Mt),r.clearDepth(Mt))},reset:function(){L=!1,nt=null,at=null,yt=null,X=!1}}}function n(){let L=!1,X=null,nt=null,at=null,yt=null,Mt=null,te=null,st=null,ce=null;return{setTest:function(Bt){L||(Bt?xt(r.STENCIL_TEST):Gt(r.STENCIL_TEST))},setMask:function(Bt){X!==Bt&&!L&&(r.stencilMask(Bt),X=Bt)},setFunc:function(Bt,bt,ue){(nt!==Bt||at!==bt||yt!==ue)&&(r.stencilFunc(Bt,bt,ue),nt=Bt,at=bt,yt=ue)},setOp:function(Bt,bt,ue){(Mt!==Bt||te!==bt||st!==ue)&&(r.stencilOp(Bt,bt,ue),Mt=Bt,te=bt,st=ue)},setLocked:function(Bt){L=Bt},setClear:function(Bt){ce!==Bt&&(r.clearStencil(Bt),ce=Bt)},reset:function(){L=!1,X=null,nt=null,at=null,yt=null,Mt=null,te=null,st=null,ce=null}}}let s=new e,a=new i,o=new n,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],g=null,m=!1,v=null,_=null,S=null,y=null,b=null,M=null,x=null,w=new lt(0,0,0),P=0,A=!1,C=null,N=null,U=null,O=null,G=null,q=r.getParameter(r.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,Q=0,V=r.getParameter(r.VERSION);V.indexOf("WebGL")!==-1?(Q=parseFloat(/^WebGL (\d)/.exec(V)[1]),k=Q>=1):V.indexOf("OpenGL ES")!==-1&&(Q=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),k=Q>=2);let tt=null,ut={},Et=r.getParameter(r.SCISSOR_BOX),Kt=r.getParameter(r.VIEWPORT),Y=new ae().fromArray(Et),ft=new ae().fromArray(Kt);function Rt(L,X,nt,at){let yt=new Uint8Array(4),Mt=r.createTexture();r.bindTexture(L,Mt),r.texParameteri(L,r.TEXTURE_MIN_FILTER,r.NEAREST),r.texParameteri(L,r.TEXTURE_MAG_FILTER,r.NEAREST);for(let te=0;te<nt;te++)L===r.TEXTURE_3D||L===r.TEXTURE_2D_ARRAY?r.texImage3D(X,0,r.RGBA,1,1,at,0,r.RGBA,r.UNSIGNED_BYTE,yt):r.texImage2D(X+te,0,r.RGBA,1,1,0,r.RGBA,r.UNSIGNED_BYTE,yt);return Mt}let kt={};kt[r.TEXTURE_2D]=Rt(r.TEXTURE_2D,r.TEXTURE_2D,1),kt[r.TEXTURE_CUBE_MAP]=Rt(r.TEXTURE_CUBE_MAP,r.TEXTURE_CUBE_MAP_POSITIVE_X,6),kt[r.TEXTURE_2D_ARRAY]=Rt(r.TEXTURE_2D_ARRAY,r.TEXTURE_2D_ARRAY,1,1),kt[r.TEXTURE_3D]=Rt(r.TEXTURE_3D,r.TEXTURE_3D,1,1),s.setClear(0,0,0,1),a.setClear(1),o.setClear(0),xt(r.DEPTH_TEST),a.setFunc(ur),_t(!1),oe($u),xt(r.CULL_FACE),ot(qs);function xt(L){h[L]!==!0&&(r.enable(L),h[L]=!0)}function Gt(L){h[L]!==!1&&(r.disable(L),h[L]=!1)}function ze(L,X){return L===r.FRAMEBUFFER?f[r.DRAW_FRAMEBUFFER]===X&&f[r.READ_FRAMEBUFFER]===X?!1:(r.bindFramebuffer(r.FRAMEBUFFER,X),f[r.DRAW_FRAMEBUFFER]=X,f[r.READ_FRAMEBUFFER]=X,!0):f[L]===X?!1:(r.bindFramebuffer(L,X),f[L]=X,!0)}function qt(L){return L===r.FRAMEBUFFER&&(L=r.DRAW_FRAMEBUFFER),f[L]||null}function le(L,X){let nt=p,at=!1;if(L){nt=d.get(X),nt===void 0&&(nt=[],d.set(X,nt));let yt=L.textures;if(nt.length!==yt.length||nt[0]!==r.COLOR_ATTACHMENT0){for(let Mt=0,te=yt.length;Mt<te;Mt++)nt[Mt]=r.COLOR_ATTACHMENT0+Mt;nt.length=yt.length,at=!0}}else nt[0]!==r.BACK&&(nt[0]=r.BACK,at=!0);at&&r.drawBuffers(nt)}function xe(L){return g!==L?(r.useProgram(L),g=L,!0):!1}let et={[Xs]:r.FUNC_ADD,[Jd]:r.FUNC_SUBTRACT,[jd]:r.FUNC_REVERSE_SUBTRACT};et[Qd]=r.MIN,et[tp]=r.MAX;let dt={[Zl]:r.ZERO,[Cr]:r.ONE,[ep]:r.SRC_COLOR,[Qu]:r.SRC_ALPHA,[op]:r.SRC_ALPHA_SATURATE,[rp]:r.DST_COLOR,[np]:r.DST_ALPHA,[ip]:r.ONE_MINUS_SRC_COLOR,[tf]:r.ONE_MINUS_SRC_ALPHA,[ap]:r.ONE_MINUS_DST_COLOR,[sp]:r.ONE_MINUS_DST_ALPHA,[lp]:r.CONSTANT_COLOR,[cp]:r.ONE_MINUS_CONSTANT_COLOR,[hp]:r.CONSTANT_ALPHA,[up]:r.ONE_MINUS_CONSTANT_ALPHA};function ot(L,X,nt,at,yt,Mt,te,st,ce,Bt){if(L===qs){m===!0&&(Gt(r.BLEND),m=!1);return}if(m===!1&&(xt(r.BLEND),m=!0),L!==Yl){if(L!==v||Bt!==A){if((_!==Xs||b!==Xs)&&(r.blendEquation(r.FUNC_ADD),_=Xs,b=Xs),Bt)switch(L){case ps:r.blendFuncSeparate(r.ONE,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case $a:r.blendFunc(r.ONE,r.ONE);break;case Ju:r.blendFuncSeparate(r.ZERO,r.ONE_MINUS_SRC_COLOR,r.ZERO,r.ONE);break;case ju:r.blendFuncSeparate(r.DST_COLOR,r.ONE_MINUS_SRC_ALPHA,r.ZERO,r.ONE);break;default:Ot("WebGLState: Invalid blending: ",L);break}else switch(L){case ps:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE_MINUS_SRC_ALPHA,r.ONE,r.ONE_MINUS_SRC_ALPHA);break;case $a:r.blendFuncSeparate(r.SRC_ALPHA,r.ONE,r.ONE,r.ONE);break;case Ju:Ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case ju:Ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ot("WebGLState: Invalid blending: ",L);break}S=null,y=null,M=null,x=null,w.set(0,0,0),P=0,v=L,A=Bt}return}yt=yt||X,Mt=Mt||nt,te=te||at,(X!==_||yt!==b)&&(r.blendEquationSeparate(et[X],et[yt]),_=X,b=yt),(nt!==S||at!==y||Mt!==M||te!==x)&&(r.blendFuncSeparate(dt[nt],dt[at],dt[Mt],dt[te]),S=nt,y=at,M=Mt,x=te),(st.equals(w)===!1||ce!==P)&&(r.blendColor(st.r,st.g,st.b,ce),w.copy(st),P=ce),v=L,A=!1}function It(L,X){L.side===pi?Gt(r.CULL_FACE):xt(r.CULL_FACE);let nt=L.side===hi;X&&(nt=!nt),_t(nt),L.blending===ps&&L.transparent===!1?ot(qs):ot(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),s.setMask(L.colorWrite);let at=L.stencilWrite;o.setTest(at),at&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),de(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?xt(r.SAMPLE_ALPHA_TO_COVERAGE):Gt(r.SAMPLE_ALPHA_TO_COVERAGE)}function _t(L){C!==L&&(L?r.frontFace(r.CW):r.frontFace(r.CCW),C=L)}function oe(L){L!==Zd?(xt(r.CULL_FACE),L!==N&&(L===$u?r.cullFace(r.BACK):L===Kd?r.cullFace(r.FRONT):r.cullFace(r.FRONT_AND_BACK))):Gt(r.CULL_FACE),N=L}function Ht(L){L!==U&&(k&&r.lineWidth(L),U=L)}function de(L,X,nt){L?(xt(r.POLYGON_OFFSET_FILL),(O!==X||G!==nt)&&(O=X,G=nt,a.getReversed()&&(X=-X,nt=-nt),r.polygonOffset(X,nt))):Gt(r.POLYGON_OFFSET_FILL)}function _e(L){L?xt(r.SCISSOR_TEST):Gt(r.SCISSOR_TEST)}function Ce(L){L===void 0&&(L=r.TEXTURE0+q-1),tt!==L&&(r.activeTexture(L),tt=L)}function F(L,X,nt){nt===void 0&&(tt===null?nt=r.TEXTURE0+q-1:nt=tt);let at=ut[nt];at===void 0&&(at={type:void 0,texture:void 0},ut[nt]=at),(at.type!==L||at.texture!==X)&&(tt!==nt&&(r.activeTexture(nt),tt=nt),r.bindTexture(L,X||kt[L]),at.type=L,at.texture=X)}function ni(){let L=ut[tt];L!==void 0&&L.type!==void 0&&(r.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function pe(){try{r.compressedTexImage2D(...arguments)}catch(L){Ot("WebGLState:",L)}}function Be(){try{r.compressedTexImage3D(...arguments)}catch(L){Ot("WebGLState:",L)}}function ct(){try{r.texSubImage2D(...arguments)}catch(L){Ot("WebGLState:",L)}}function $e(){try{r.texSubImage3D(...arguments)}catch(L){Ot("WebGLState:",L)}}function $t(){try{r.compressedTexSubImage2D(...arguments)}catch(L){Ot("WebGLState:",L)}}function ie(){try{r.compressedTexSubImage3D(...arguments)}catch(L){Ot("WebGLState:",L)}}function R(){try{r.texStorage2D(...arguments)}catch(L){Ot("WebGLState:",L)}}function T(){try{r.texStorage3D(...arguments)}catch(L){Ot("WebGLState:",L)}}function z(){try{r.texImage2D(...arguments)}catch(L){Ot("WebGLState:",L)}}function it(){try{r.texImage3D(...arguments)}catch(L){Ot("WebGLState:",L)}}function j(L){return u[L]!==void 0?u[L]:r.getParameter(L)}function ht(L,X){u[L]!==X&&(r.pixelStorei(L,X),u[L]=X)}function mt(L){Y.equals(L)===!1&&(r.scissor(L.x,L.y,L.z,L.w),Y.copy(L))}function Z(L){ft.equals(L)===!1&&(r.viewport(L.x,L.y,L.z,L.w),ft.copy(L))}function K(L,X){let nt=c.get(X);nt===void 0&&(nt=new WeakMap,c.set(X,nt));let at=nt.get(L);at===void 0&&(at=r.getUniformBlockIndex(X,L.name),r.uniformBlockBinding(X,at,at),nt.set(L,at))}function pt(L,X,nt){let yt=c.get(X).get(L);l[yt]!==nt&&(r.bindBufferBase(r.UNIFORM_BUFFER,yt,nt),l[yt]=nt)}function Lt(){r.disable(r.BLEND),r.disable(r.CULL_FACE),r.disable(r.DEPTH_TEST),r.disable(r.POLYGON_OFFSET_FILL),r.disable(r.SCISSOR_TEST),r.disable(r.STENCIL_TEST),r.disable(r.SAMPLE_ALPHA_TO_COVERAGE),r.blendEquation(r.FUNC_ADD),r.blendFunc(r.ONE,r.ZERO),r.blendFuncSeparate(r.ONE,r.ZERO,r.ONE,r.ZERO),r.blendColor(0,0,0,0),r.colorMask(!0,!0,!0,!0),r.clearColor(0,0,0,0),r.depthMask(!0),r.depthFunc(r.LESS),a.setReversed(!1),r.clearDepth(1),r.stencilMask(4294967295),r.stencilFunc(r.ALWAYS,0,4294967295),r.stencilOp(r.KEEP,r.KEEP,r.KEEP),r.clearStencil(0),r.cullFace(r.BACK),r.frontFace(r.CCW),r.polygonOffset(0,0),r.activeTexture(r.TEXTURE0),r.bindFramebuffer(r.FRAMEBUFFER,null),r.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),r.bindFramebuffer(r.READ_FRAMEBUFFER,null),r.useProgram(null),r.lineWidth(1),r.scissor(0,0,r.canvas.width,r.canvas.height),r.viewport(0,0,r.canvas.width,r.canvas.height),r.pixelStorei(r.PACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_ALIGNMENT,4),r.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,!1),r.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),r.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,r.BROWSER_DEFAULT_WEBGL),r.pixelStorei(r.PACK_ROW_LENGTH,0),r.pixelStorei(r.PACK_SKIP_PIXELS,0),r.pixelStorei(r.PACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_ROW_LENGTH,0),r.pixelStorei(r.UNPACK_IMAGE_HEIGHT,0),r.pixelStorei(r.UNPACK_SKIP_PIXELS,0),r.pixelStorei(r.UNPACK_SKIP_ROWS,0),r.pixelStorei(r.UNPACK_SKIP_IMAGES,0),h={},u={},tt=null,ut={},f={},l={},d=new WeakMap,p=[],g=null,m=!1,v=null,_=null,S=null,y=null,b=null,M=null,x=null,w=new lt(0,0,0),P=0,A=!1,C=null,N=null,U=null,O=null,G=null,Y.set(0,0,r.canvas.width,r.canvas.height),ft.set(0,0,r.canvas.width,r.canvas.height),s.reset(),a.reset(),o.reset()}return{buffers:{color:s,depth:a,stencil:o},enable:xt,disable:Gt,bindFramebuffer:ze,getBoundFramebuffer:qt,drawBuffers:le,useProgram:xe,setBlending:ot,setMaterial:It,setFlipSided:_t,setCullFace:oe,setLineWidth:Ht,setPolygonOffset:de,setScissorTest:_e,activeTexture:Ce,bindTexture:F,unbindTexture:ni,compressedTexImage2D:pe,compressedTexImage3D:Be,texImage2D:z,texImage3D:it,pixelStorei:ht,getParameter:j,updateUBOMapping:K,uniformBlockBinding:pt,texStorage2D:R,texStorage3D:T,texSubImage2D:ct,texSubImage3D:$e,compressedTexSubImage2D:$t,compressedTexSubImage3D:ie,scissor:mt,viewport:Z,reset:Lt}}function cw(r,t,e,i,n,s,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new J,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,g=new FinalizationRegistry(R=>p.delete(R)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(R,T){return m?new OffscreenCanvas(R,T):_a("canvas")}function _(R,T,z){let it=1,j=ie(R);if((j.width>z||j.height>z)&&(it=z/Math.max(j.width,j.height)),it<1)if(typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&R instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&R instanceof ImageBitmap||typeof VideoFrame<"u"&&R instanceof VideoFrame){let ht=Math.floor(it*j.width),mt=Math.floor(it*j.height);f===void 0&&(f=v(ht,mt));let Z=T?v(ht,mt):f;return Z.width=ht,Z.height=mt,Z.getContext("2d").drawImage(R,0,0,ht,mt),St("WebGLRenderer: Texture has been resized from ("+j.width+"x"+j.height+") to ("+ht+"x"+mt+")."),Z}else return"data"in R&&St("WebGLRenderer: Image in DataTexture is too big ("+j.width+"x"+j.height+")."),R;return R}function S(R){return R.type===bi&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:R.generateMipmaps}function y(R){r.generateMipmap(R)}function b(R){return R.isWebGLCubeRenderTarget?r.TEXTURE_CUBE_MAP:R.isWebGL3DRenderTarget?r.TEXTURE_3D:R.isWebGLArrayRenderTarget||R.isCompressedArrayTexture?r.TEXTURE_2D_ARRAY:r.TEXTURE_2D}function M(R,T,z,it,j,ht=!1){if(R!==null){if(r[R]!==void 0)return r[R];St("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+R+"'")}let mt;it&&(mt=t.get("EXT_texture_norm16"),mt||St("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let Z=T;if(T===r.RED&&(z===r.FLOAT&&(Z=r.R32F),z===r.HALF_FLOAT&&(Z=r.R16F),z===r.UNSIGNED_BYTE&&(Z=r.R8),z===r.UNSIGNED_SHORT&&mt&&(Z=mt.R16_EXT),z===r.SHORT&&mt&&(Z=mt.R16_SNORM_EXT)),T===r.RED_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.R8UI),z===r.UNSIGNED_SHORT&&(Z=r.R16UI),z===r.UNSIGNED_INT&&(Z=r.R32UI),z===r.BYTE&&(Z=r.R8I),z===r.SHORT&&(Z=r.R16I),z===r.INT&&(Z=r.R32I)),T===r.RG&&(z===r.FLOAT&&(Z=r.RG32F),z===r.HALF_FLOAT&&(Z=r.RG16F),z===r.UNSIGNED_BYTE&&(Z=r.RG8),z===r.UNSIGNED_SHORT&&mt&&(Z=mt.RG16_EXT),z===r.SHORT&&mt&&(Z=mt.RG16_SNORM_EXT)),T===r.RG_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.RG8UI),z===r.UNSIGNED_SHORT&&(Z=r.RG16UI),z===r.UNSIGNED_INT&&(Z=r.RG32UI),z===r.BYTE&&(Z=r.RG8I),z===r.SHORT&&(Z=r.RG16I),z===r.INT&&(Z=r.RG32I)),T===r.RGB_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.RGB8UI),z===r.UNSIGNED_SHORT&&(Z=r.RGB16UI),z===r.UNSIGNED_INT&&(Z=r.RGB32UI),z===r.BYTE&&(Z=r.RGB8I),z===r.SHORT&&(Z=r.RGB16I),z===r.INT&&(Z=r.RGB32I)),T===r.RGBA_INTEGER&&(z===r.UNSIGNED_BYTE&&(Z=r.RGBA8UI),z===r.UNSIGNED_SHORT&&(Z=r.RGBA16UI),z===r.UNSIGNED_INT&&(Z=r.RGBA32UI),z===r.BYTE&&(Z=r.RGBA8I),z===r.SHORT&&(Z=r.RGBA16I),z===r.INT&&(Z=r.RGBA32I)),T===r.RGB&&(z===r.UNSIGNED_SHORT&&mt&&(Z=mt.RGB16_EXT),z===r.SHORT&&mt&&(Z=mt.RGB16_SNORM_EXT),z===r.UNSIGNED_INT_5_9_9_9_REV&&(Z=r.RGB9_E5),z===r.UNSIGNED_INT_10F_11F_11F_REV&&(Z=r.R11F_G11F_B10F)),T===r.RGBA){let K=ht?xa:ge.getTransfer(j);z===r.FLOAT&&(Z=r.RGBA32F),z===r.HALF_FLOAT&&(Z=r.RGBA16F),z===r.UNSIGNED_BYTE&&(Z=K===Pe?r.SRGB8_ALPHA8:r.RGBA8),z===r.UNSIGNED_SHORT&&mt&&(Z=mt.RGBA16_EXT),z===r.SHORT&&mt&&(Z=mt.RGBA16_SNORM_EXT),z===r.UNSIGNED_SHORT_4_4_4_4&&(Z=r.RGBA4),z===r.UNSIGNED_SHORT_5_5_5_1&&(Z=r.RGB5_A1)}return(Z===r.R16F||Z===r.R32F||Z===r.RG16F||Z===r.RG32F||Z===r.RGBA16F||Z===r.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function x(R,T){let z;return R?T===null||T===en||T===Ys?z=r.DEPTH24_STENCIL8:T===bi?z=r.DEPTH32F_STENCIL8:T===Lr&&(z=r.DEPTH24_STENCIL8,St("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):T===null||T===en||T===Ys?z=r.DEPTH_COMPONENT24:T===bi?z=r.DEPTH_COMPONENT32F:T===Lr&&(z=r.DEPTH_COMPONENT16),z}function w(R,T){return S(R)===!0||R.isFramebufferTexture&&R.minFilter!==He&&R.minFilter!==Me?Math.log2(Math.max(T.width,T.height))+1:R.mipmaps.length>0?R.mipmaps.length:R.isCompressedTexture&&Array.isArray(R.image)?T.mipmaps.length:1}function P(R){let T=new WeakRef(R);i.get(R).__ref=T,p.add(T),g.register(R,T,T)}function A(R){let T=i.get(R).__ref;T!==void 0&&(p.delete(T),g.unregister(T))}function C(R){U(R.target)}function N(R){O(R.target)}function U(R){R.removeEventListener("dispose",C),A(R),q(R),R.isVideoTexture&&h.delete(R),R.isHTMLTexture&&u.delete(R)}function O(R){R.removeEventListener("dispose",N),A(R),Q(R)}function G(){for(let R of p){let T=R.deref();T!==void 0&&(T.isRenderTarget===!0?O(T):U(T))}p.clear(),u.clear()}function q(R){let T=i.get(R);if(T.__webglInit===void 0)return;let z=R.source,it=d.get(z);if(it){let j=it[T.__cacheKey];j.usedTimes--,j.usedTimes===0&&k(R),Object.keys(it).length===0&&d.delete(z)}i.remove(R)}function k(R){let T=i.get(R);r.deleteTexture(T.__webglTexture);let z=R.source,it=d.get(z);delete it[T.__cacheKey],a.memory.textures--}function Q(R){let T=i.get(R);T.__depthDisposeCallback&&T.__depthDisposeCallback();let z=R.depthTexture;if(z&&z.renderTarget===R&&U(z),R.isWebGLCubeRenderTarget)for(let j=0;j<6;j++){if(Array.isArray(T.__webglFramebuffer[j]))for(let ht=0;ht<T.__webglFramebuffer[j].length;ht++)r.deleteFramebuffer(T.__webglFramebuffer[j][ht]);else r.deleteFramebuffer(T.__webglFramebuffer[j]);T.__webglDepthbuffer&&r.deleteRenderbuffer(T.__webglDepthbuffer[j])}else{if(Array.isArray(T.__webglFramebuffer))for(let j=0;j<T.__webglFramebuffer.length;j++)r.deleteFramebuffer(T.__webglFramebuffer[j]);else r.deleteFramebuffer(T.__webglFramebuffer);if(T.__webglDepthbuffer&&r.deleteRenderbuffer(T.__webglDepthbuffer),T.__webglMultisampledFramebuffer&&r.deleteFramebuffer(T.__webglMultisampledFramebuffer),T.__webglColorRenderbuffer)for(let j=0;j<T.__webglColorRenderbuffer.length;j++)T.__webglColorRenderbuffer[j]&&r.deleteRenderbuffer(T.__webglColorRenderbuffer[j]);T.__webglDepthRenderbuffer&&r.deleteRenderbuffer(T.__webglDepthRenderbuffer)}let it=R.textures;for(let j=0,ht=it.length;j<ht;j++){let mt=i.get(it[j]);mt.__webglTexture&&(r.deleteTexture(mt.__webglTexture),a.memory.textures--),i.remove(it[j])}i.remove(R)}let V=0;function tt(){V=0}function ut(){return V}function Et(R){V=R}function Kt(){let R=V;return R>=n.maxTextures&&St("WebGLTextures: Trying to use "+(R+1)+" texture units while this GPU supports only "+n.maxTextures),V+=1,R}function Y(R){let T=[];return T.push(R.wrapS),T.push(R.wrapT),T.push(R.wrapR||0),T.push(R.magFilter),T.push(R.minFilter),T.push(R.anisotropy),T.push(R.internalFormat),T.push(R.format),T.push(R.type),T.push(R.generateMipmaps),T.push(R.mipmapsAutoUpdate),T.push(R.premultiplyAlpha),T.push(R.flipY),T.push(R.unpackAlignment),T.push(R.colorSpace),T.join()}function ft(R,T){let z=i.get(R);if(R.isVideoTexture&&$e(R),R.isRenderTargetTexture===!1&&R.isExternalTexture!==!0&&R.version>0&&z.__version!==R.version){let it=R.image;if(it===null)St("WebGLRenderer: Texture marked for update but no image data found.");else if(it.complete===!1)St("WebGLRenderer: Texture marked for update but image is incomplete");else{ot(z,R,T);return}}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(r.TEXTURE_2D,z.__webglTexture,r.TEXTURE0+T)}function Rt(R,T){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){ot(z,R,T);return}else R.isExternalTexture&&(z.__webglTexture=R.sourceTexture?R.sourceTexture:null);e.bindTexture(r.TEXTURE_2D_ARRAY,z.__webglTexture,r.TEXTURE0+T)}function kt(R,T){let z=i.get(R);if(R.isRenderTargetTexture===!1&&R.version>0&&z.__version!==R.version){ot(z,R,T);return}e.bindTexture(r.TEXTURE_3D,z.__webglTexture,r.TEXTURE0+T)}function xt(R,T){let z=i.get(R);if(R.version>0&&z.__version!==R.version){It(z,R,T);return}e.bindTexture(r.TEXTURE_CUBE_MAP,z.__webglTexture,r.TEXTURE0+T)}let Gt={[ln]:r.REPEAT,[Fi]:r.CLAMP_TO_EDGE,[ma]:r.MIRRORED_REPEAT},ze={[He]:r.NEAREST,[ja]:r.NEAREST_MIPMAP_NEAREST,[$l]:r.NEAREST_MIPMAP_LINEAR,[Me]:r.LINEAR,[cf]:r.LINEAR_MIPMAP_NEAREST,[tn]:r.LINEAR_MIPMAP_LINEAR},qt={[Sp]:r.NEVER,[_f]:r.ALWAYS,[Mp]:r.LESS,[vf]:r.LEQUAL,[bp]:r.EQUAL,[xf]:r.GEQUAL,[wp]:r.GREATER,[Tp]:r.NOTEQUAL};function le(R,T){let z=T.magFilter,it=T.minFilter;if(T.type===bi&&T.format!==En&&T.format!==Nn&&t.has("OES_texture_float_linear")===!1&&((z!==He||it!==He&&it!==ja)&&Mi("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),z=He,it=it!==He&&it!==Me&&T.mipmaps.length>0?ja:He),r.texParameteri(R,r.TEXTURE_WRAP_S,Gt[T.wrapS]),r.texParameteri(R,r.TEXTURE_WRAP_T,Gt[T.wrapT]),(R===r.TEXTURE_3D||R===r.TEXTURE_2D_ARRAY)&&r.texParameteri(R,r.TEXTURE_WRAP_R,Gt[T.wrapR]),r.texParameteri(R,r.TEXTURE_MAG_FILTER,ze[z]),r.texParameteri(R,r.TEXTURE_MIN_FILTER,ze[it]),T.compareFunction&&(r.texParameteri(R,r.TEXTURE_COMPARE_MODE,r.COMPARE_REF_TO_TEXTURE),r.texParameteri(R,r.TEXTURE_COMPARE_FUNC,qt[T.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(T.magFilter===He||T.minFilter!==$l&&T.minFilter!==tn||T.type===bi&&t.has("OES_texture_float_linear")===!1)return;if(T.anisotropy>1||i.get(T).__currentAnisotropy){let j=t.get("EXT_texture_filter_anisotropic");r.texParameterf(R,j.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(T.anisotropy,n.getMaxAnisotropy())),i.get(T).__currentAnisotropy=T.anisotropy}}}function xe(R,T){let z=!1;R.__webglInit===void 0&&(R.__webglInit=!0,T.addEventListener("dispose",C),P(T));let it=T.source,j=d.get(it);j===void 0&&(j={},d.set(it,j));let ht=Y(T);if(ht!==R.__cacheKey){j[ht]===void 0&&(j[ht]={texture:r.createTexture(),usedTimes:0},a.memory.textures++,z=!0),j[ht].usedTimes++;let mt=j[R.__cacheKey];mt!==void 0&&(j[R.__cacheKey].usedTimes--,mt.usedTimes===0&&k(T)),R.__cacheKey=ht,R.__webglTexture=j[ht].texture}return z}function et(R,T,z){return Math.floor(Math.floor(R/z)/T)}function dt(R,T,z,it){let ht=R.updateRanges;if(ht.length===0)e.texSubImage2D(r.TEXTURE_2D,0,0,0,T.width,T.height,z,it,T.data);else{ht.sort((Lt,L)=>Lt.start-L.start);let mt=0;for(let Lt=1;Lt<ht.length;Lt++){let L=ht[mt],X=ht[Lt],nt=L.start+L.count,at=et(X.start,T.width,4),yt=et(L.start,T.width,4);X.start<=nt+1&&at===yt&&et(X.start+X.count-1,T.width,4)===at?L.count=Math.max(L.count,X.start+X.count-L.start):(++mt,ht[mt]=X)}ht.length=mt+1;let Z=e.getParameter(r.UNPACK_ROW_LENGTH),K=e.getParameter(r.UNPACK_SKIP_PIXELS),pt=e.getParameter(r.UNPACK_SKIP_ROWS);e.pixelStorei(r.UNPACK_ROW_LENGTH,T.width);for(let Lt=0,L=ht.length;Lt<L;Lt++){let X=ht[Lt],nt=Math.floor(X.start/4),at=Math.ceil(X.count/4),yt=nt%T.width,Mt=Math.floor(nt/T.width),te=at,st=1;e.pixelStorei(r.UNPACK_SKIP_PIXELS,yt),e.pixelStorei(r.UNPACK_SKIP_ROWS,Mt),e.texSubImage2D(r.TEXTURE_2D,0,yt,Mt,te,st,z,it,T.data)}R.clearUpdateRanges(),e.pixelStorei(r.UNPACK_ROW_LENGTH,Z),e.pixelStorei(r.UNPACK_SKIP_PIXELS,K),e.pixelStorei(r.UNPACK_SKIP_ROWS,pt)}}function ot(R,T,z){let it=r.TEXTURE_2D;(T.isDataArrayTexture||T.isCompressedArrayTexture)&&(it=r.TEXTURE_2D_ARRAY),T.isData3DTexture&&(it=r.TEXTURE_3D);let j=xe(R,T),ht=T.source;e.bindTexture(it,R.__webglTexture,r.TEXTURE0+z);let mt=i.get(ht);if(ht.version!==mt.__version||j===!0){if(e.activeTexture(r.TEXTURE0+z),(typeof ImageBitmap<"u"&&T.image instanceof ImageBitmap)===!1){let st=ge.getPrimaries(ge.workingColorSpace),ce=T.colorSpace===Jn?null:ge.getPrimaries(T.colorSpace),Bt=T.colorSpace===Jn||st===ce?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,Bt)}e.pixelStorei(r.UNPACK_ALIGNMENT,T.unpackAlignment);let K=_(T.image,!1,n.maxTextureSize);K=$t(T,K);let pt=s.convert(T.format,T.colorSpace),Lt=s.convert(T.type),L=M(T.internalFormat,pt,Lt,T.normalized,T.colorSpace,T.isVideoTexture);le(it,T);let X,nt=T.mipmaps,at=T.isVideoTexture!==!0,yt=mt.__version===void 0||j===!0,Mt=ht.dataReady,te=w(T,K);if(T.isDepthTexture)L=x(T.format===Nn,T.type),yt&&(at?e.texStorage2D(r.TEXTURE_2D,1,L,K.width,K.height):e.texImage2D(r.TEXTURE_2D,0,L,K.width,K.height,0,pt,Lt,null));else if(T.isDataTexture)if(nt.length>0){at&&yt&&e.texStorage2D(r.TEXTURE_2D,te,L,nt[0].width,nt[0].height);for(let st=0,ce=nt.length;st<ce;st++)X=nt[st],at?Mt&&e.texSubImage2D(r.TEXTURE_2D,st,0,0,X.width,X.height,pt,Lt,X.data):e.texImage2D(r.TEXTURE_2D,st,L,X.width,X.height,0,pt,Lt,X.data);T.generateMipmaps=!1}else at?(yt&&e.texStorage2D(r.TEXTURE_2D,te,L,K.width,K.height),Mt&&dt(T,K,pt,Lt)):e.texImage2D(r.TEXTURE_2D,0,L,K.width,K.height,0,pt,Lt,K.data);else if(T.isCompressedTexture)if(T.isCompressedArrayTexture){at&&yt&&e.texStorage3D(r.TEXTURE_2D_ARRAY,te,L,nt[0].width,nt[0].height,K.depth);for(let st=0,ce=nt.length;st<ce;st++)if(X=nt[st],T.format!==xi)if(pt!==null)if(at){if(Mt)if(T.layerUpdates.size>0){let Bt=Mf(X.width,X.height,T.format,T.type);for(let bt of T.layerUpdates){let ue=X.data.subarray(bt*Bt/X.data.BYTES_PER_ELEMENT,(bt+1)*Bt/X.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,st,0,0,bt,X.width,X.height,1,pt,ue)}}else e.compressedTexSubImage3D(r.TEXTURE_2D_ARRAY,st,0,0,0,X.width,X.height,K.depth,pt,X.data)}else e.compressedTexImage3D(r.TEXTURE_2D_ARRAY,st,L,X.width,X.height,K.depth,0,X.data,0,0);else St("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else at?Mt&&e.texSubImage3D(r.TEXTURE_2D_ARRAY,st,0,0,0,X.width,X.height,K.depth,pt,Lt,X.data):e.texImage3D(r.TEXTURE_2D_ARRAY,st,L,X.width,X.height,K.depth,0,pt,Lt,X.data);T.layerUpdates.size>0&&T.clearLayerUpdates()}else{at&&yt&&e.texStorage2D(r.TEXTURE_2D,te,L,nt[0].width,nt[0].height);for(let st=0,ce=nt.length;st<ce;st++)X=nt[st],T.format!==xi?pt!==null?at?Mt&&e.compressedTexSubImage2D(r.TEXTURE_2D,st,0,0,X.width,X.height,pt,X.data):e.compressedTexImage2D(r.TEXTURE_2D,st,L,X.width,X.height,0,X.data):St("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):at?Mt&&e.texSubImage2D(r.TEXTURE_2D,st,0,0,X.width,X.height,pt,Lt,X.data):e.texImage2D(r.TEXTURE_2D,st,L,X.width,X.height,0,pt,Lt,X.data)}else if(T.isDataArrayTexture)if(at){if(yt&&e.texStorage3D(r.TEXTURE_2D_ARRAY,te,L,K.width,K.height,K.depth),Mt)if(T.layerUpdates.size>0){let st=Mf(K.width,K.height,T.format,T.type);for(let ce of T.layerUpdates){let Bt=K.data.subarray(ce*st/K.data.BYTES_PER_ELEMENT,(ce+1)*st/K.data.BYTES_PER_ELEMENT);e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,ce,K.width,K.height,1,pt,Lt,Bt)}T.clearLayerUpdates()}else e.texSubImage3D(r.TEXTURE_2D_ARRAY,0,0,0,0,K.width,K.height,K.depth,pt,Lt,K.data)}else e.texImage3D(r.TEXTURE_2D_ARRAY,0,L,K.width,K.height,K.depth,0,pt,Lt,K.data);else if(T.isData3DTexture)at?(yt&&e.texStorage3D(r.TEXTURE_3D,te,L,K.width,K.height,K.depth),Mt&&e.texSubImage3D(r.TEXTURE_3D,0,0,0,0,K.width,K.height,K.depth,pt,Lt,K.data)):e.texImage3D(r.TEXTURE_3D,0,L,K.width,K.height,K.depth,0,pt,Lt,K.data);else if(T.isFramebufferTexture){if(yt)if(at)e.texStorage2D(r.TEXTURE_2D,te,L,K.width,K.height);else{let st=K.width,ce=K.height;for(let Bt=0;Bt<te;Bt++)e.texImage2D(r.TEXTURE_2D,Bt,L,st,ce,0,pt,Lt,null),st>>=1,ce>>=1}}else if(T.isHTMLTexture){if(typeof r.texElementSubImage2D=="function"){let st=r.canvas;if(st.getAttribute("content")!=="drawable"&&st.setAttribute("content","drawable"),K.hasAttribute("drawable")||K.setAttribute("drawable",""),K.parentNode!==st){st.appendChild(K),u.add(T),st.onpaint=ue=>{let si=ue.changedElements;for(let xn of u)si.includes(xn.image)&&(xn.needsUpdate=!0)},st.requestPaint();return}let ce;try{ce=st.getElementImageDefaultSize(K)}catch(ue){if(ue.name!=="InvalidStateError")throw ue;st.requestPaint();return}let Bt=Math.ceil(ce.width),bt=Math.ceil(ce.height);if(Bt===0||bt===0)return;(yt||R.__width!==Bt||R.__height!==bt)&&(e.texImage2D(r.TEXTURE_2D,0,r.RGBA8,Bt,bt,0,r.RGBA,r.UNSIGNED_BYTE,null),R.__width=Bt,R.__height=bt),r.texElementSubImage2D(r.TEXTURE_2D,0,0,0,K,{width:Bt,height:bt}),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_MIN_FILTER,r.LINEAR),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_S,r.CLAMP_TO_EDGE),r.texParameteri(r.TEXTURE_2D,r.TEXTURE_WRAP_T,r.CLAMP_TO_EDGE)}}else if(nt.length>0){if(at&&yt){let st=ie(nt[0]);e.texStorage2D(r.TEXTURE_2D,te,L,st.width,st.height)}for(let st=0,ce=nt.length;st<ce;st++)X=nt[st],at?Mt&&e.texSubImage2D(r.TEXTURE_2D,st,0,0,pt,Lt,X):e.texImage2D(r.TEXTURE_2D,st,L,pt,Lt,X);T.generateMipmaps=!1}else if(at){if(yt){let st=ie(K);e.texStorage2D(r.TEXTURE_2D,te,L,st.width,st.height)}Mt&&e.texSubImage2D(r.TEXTURE_2D,0,0,0,pt,Lt,K)}else e.texImage2D(r.TEXTURE_2D,0,L,pt,Lt,K);S(T)&&T.mipmapsAutoUpdate===!0&&y(it),mt.__version=ht.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function It(R,T,z){if(T.image.length!==6)return;let it=xe(R,T),j=T.source;e.bindTexture(r.TEXTURE_CUBE_MAP,R.__webglTexture,r.TEXTURE0+z);let ht=i.get(j);if(j.version!==ht.__version||it===!0){e.activeTexture(r.TEXTURE0+z);let mt=ge.getPrimaries(ge.workingColorSpace),Z=T.colorSpace===Jn?null:ge.getPrimaries(T.colorSpace),K=T.colorSpace===Jn||mt===Z?r.NONE:r.BROWSER_DEFAULT_WEBGL;e.pixelStorei(r.UNPACK_FLIP_Y_WEBGL,T.flipY),e.pixelStorei(r.UNPACK_PREMULTIPLY_ALPHA_WEBGL,T.premultiplyAlpha),e.pixelStorei(r.UNPACK_ALIGNMENT,T.unpackAlignment),e.pixelStorei(r.UNPACK_COLORSPACE_CONVERSION_WEBGL,K);let pt=T.isCompressedTexture||T.image[0].isCompressedTexture,Lt=T.image[0]&&T.image[0].isDataTexture,L=[];for(let bt=0;bt<6;bt++)!pt&&!Lt?L[bt]=_(T.image[bt],!0,n.maxCubemapSize):L[bt]=Lt?T.image[bt].image:T.image[bt],L[bt]=$t(T,L[bt]);let X=L[0],nt=s.convert(T.format,T.colorSpace),at=s.convert(T.type),yt=M(T.internalFormat,nt,at,T.normalized,T.colorSpace),Mt=T.isVideoTexture!==!0,te=ht.__version===void 0||it===!0,st=j.dataReady,ce=w(T,X);le(r.TEXTURE_CUBE_MAP,T);let Bt;if(T.isDepthTexture){if(yt=x(T.format===Nn,T.type),te)if(Mt)e.texStorage2D(r.TEXTURE_CUBE_MAP,1,yt,X.width,X.height);else for(let bt=0;bt<6;bt++)e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,yt,X.width,X.height,0,nt,at,null)}else if(pt){Mt&&te&&e.texStorage2D(r.TEXTURE_CUBE_MAP,ce,yt,X.width,X.height);for(let bt=0;bt<6;bt++){Bt=L[bt].mipmaps;for(let ue=0;ue<Bt.length;ue++){let si=Bt[ue];T.format!==xi?nt!==null?Mt?st&&e.compressedTexSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue,0,0,si.width,si.height,nt,si.data):e.compressedTexImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue,yt,si.width,si.height,0,si.data):St("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Mt?st&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue,0,0,si.width,si.height,nt,at,si.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue,yt,si.width,si.height,0,nt,at,si.data)}}}else{if(Bt=T.mipmaps,Mt&&te){Bt.length>0&&ce++;let bt=ie(L[0]);e.texStorage2D(r.TEXTURE_CUBE_MAP,ce,yt,bt.width,bt.height)}for(let bt=0;bt<6;bt++)if(Lt){Mt?st&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,L[bt].width,L[bt].height,nt,at,L[bt].data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,yt,L[bt].width,L[bt].height,0,nt,at,L[bt].data);for(let ue=0;ue<Bt.length;ue++){let xn=Bt[ue].image[bt].image;Mt?st&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue+1,0,0,xn.width,xn.height,nt,at,xn.data):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue+1,yt,xn.width,xn.height,0,nt,at,xn.data)}}else{Mt?st&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,0,0,nt,at,L[bt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,0,yt,nt,at,L[bt]);for(let ue=0;ue<Bt.length;ue++){let si=Bt[ue];Mt?st&&e.texSubImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue+1,0,0,nt,at,si.image[bt]):e.texImage2D(r.TEXTURE_CUBE_MAP_POSITIVE_X+bt,ue+1,yt,nt,at,si.image[bt])}}}S(T)&&T.mipmapsAutoUpdate===!0&&y(r.TEXTURE_CUBE_MAP),ht.__version=j.version,T.onUpdate&&T.onUpdate(T)}R.__version=T.version}function _t(R,T,z,it,j,ht){let mt=s.convert(z.format,z.colorSpace),Z=s.convert(z.type),K=M(z.internalFormat,mt,Z,z.normalized,z.colorSpace),pt=i.get(T),Lt=i.get(z);if(Lt.__renderTarget=T,!pt.__hasExternalTextures){let L=Math.max(1,T.width>>ht),X=Math.max(1,T.height>>ht);j===r.TEXTURE_3D||j===r.TEXTURE_2D_ARRAY?e.texImage3D(j,ht,K,L,X,T.depth,0,mt,Z,null):e.texImage2D(j,ht,K,L,X,0,mt,Z,null)}e.bindFramebuffer(r.FRAMEBUFFER,R),ct(T)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,it,j,Lt.__webglTexture,0,Be(T)):(j===r.TEXTURE_2D||j>=r.TEXTURE_CUBE_MAP_POSITIVE_X&&j<=r.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&r.framebufferTexture2D(r.FRAMEBUFFER,it,j,Lt.__webglTexture,ht),e.bindFramebuffer(r.FRAMEBUFFER,null)}function oe(R,T,z){if(r.bindRenderbuffer(r.RENDERBUFFER,R),T.depthBuffer){let it=T.depthTexture,j=it&&it.isDepthTexture?it.type:null,ht=x(T.stencilBuffer,j),mt=T.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;ct(T)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Be(T),ht,T.width,T.height):z?r.renderbufferStorageMultisample(r.RENDERBUFFER,Be(T),ht,T.width,T.height):r.renderbufferStorage(r.RENDERBUFFER,ht,T.width,T.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,mt,r.RENDERBUFFER,R)}else{let it=T.textures;for(let j=0;j<it.length;j++){let ht=it[j],mt=s.convert(ht.format,ht.colorSpace),Z=s.convert(ht.type),K=M(ht.internalFormat,mt,Z,ht.normalized,ht.colorSpace);ct(T)?o.renderbufferStorageMultisampleEXT(r.RENDERBUFFER,Be(T),K,T.width,T.height):z?r.renderbufferStorageMultisample(r.RENDERBUFFER,Be(T),K,T.width,T.height):r.renderbufferStorage(r.RENDERBUFFER,K,T.width,T.height)}}r.bindRenderbuffer(r.RENDERBUFFER,null)}function Ht(R,T,z){let it=T.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(r.FRAMEBUFFER,R),!(T.depthTexture&&T.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let j=i.get(T.depthTexture);j.__renderTarget=T;let ht=it?T.depthTexture.image[0]:T.depthTexture.image;(!j.__webglTexture||ht.width!==T.width||ht.height!==T.height)&&(ht.width=T.width,ht.height=T.height,T.depthTexture.needsUpdate=!0),it?xt(T.depthTexture,0):ft(T.depthTexture,0);let mt=j.__webglTexture,Z=Be(T),K=it?r.TEXTURE_CUBE_MAP_POSITIVE_X+z:r.TEXTURE_2D,pt=T.depthTexture.format===Nn?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;if(T.depthTexture.format===En)ct(T)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,pt,K,mt,0,Z):r.framebufferTexture2D(r.FRAMEBUFFER,pt,K,mt,0);else if(T.depthTexture.format===Nn)ct(T)?o.framebufferTexture2DMultisampleEXT(r.FRAMEBUFFER,pt,K,mt,0,Z):r.framebufferTexture2D(r.FRAMEBUFFER,pt,K,mt,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function de(R){let T=i.get(R),z=R.isWebGLCubeRenderTarget===!0;if(T.__boundDepthTexture!==R.depthTexture){let it=R.depthTexture;if(T.__depthDisposeCallback&&T.__depthDisposeCallback(),it){let j=()=>{delete T.__boundDepthTexture,delete T.__depthDisposeCallback,it.removeEventListener("dispose",j)};it.addEventListener("dispose",j),T.__depthDisposeCallback=j}T.__boundDepthTexture=it}if(R.depthTexture&&!T.__autoAllocateDepthBuffer)if(z)for(let it=0;it<6;it++)Ht(T.__webglFramebuffer[it],R,it);else R.texture.mipmaps.length>0?Ht(T.__webglFramebuffer[0],R,0):Ht(T.__webglFramebuffer,R,0);else if(z){T.__webglDepthbuffer=[];for(let it=0;it<6;it++)if(e.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer[it]),T.__webglDepthbuffer[it]===void 0)T.__webglDepthbuffer[it]=r.createRenderbuffer(),oe(T.__webglDepthbuffer[it],R,!1);else{let j=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ht=T.__webglDepthbuffer[it];r.bindRenderbuffer(r.RENDERBUFFER,ht),r.framebufferRenderbuffer(r.FRAMEBUFFER,j,r.RENDERBUFFER,ht)}}else if(R.texture.mipmaps.length>0?e.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer[0]):e.bindFramebuffer(r.FRAMEBUFFER,T.__webglFramebuffer),T.__webglDepthbuffer===void 0)T.__webglDepthbuffer=r.createRenderbuffer(),oe(T.__webglDepthbuffer,R,!1);else{let j=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,ht=T.__webglDepthbuffer;r.bindRenderbuffer(r.RENDERBUFFER,ht),r.framebufferRenderbuffer(r.FRAMEBUFFER,j,r.RENDERBUFFER,ht)}e.bindFramebuffer(r.FRAMEBUFFER,null)}function _e(R,T,z){let it=i.get(R);T!==void 0&&_t(it.__webglFramebuffer,R,R.texture,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,0),z!==void 0&&de(R)}function Ce(R){let T=R.texture,z=i.get(R),it=i.get(T);R.addEventListener("dispose",N),P(R);let j=R.textures,ht=R.isWebGLCubeRenderTarget===!0,mt=j.length>1;if(mt||(it.__webglTexture===void 0&&(it.__webglTexture=r.createTexture()),it.__version=T.version,a.memory.textures++),ht){z.__webglFramebuffer=[];for(let Z=0;Z<6;Z++)if(T.mipmaps.length>0){z.__webglFramebuffer[Z]=[];for(let K=0;K<T.mipmaps.length;K++)z.__webglFramebuffer[Z][K]=r.createFramebuffer()}else z.__webglFramebuffer[Z]=r.createFramebuffer()}else{if(T.mipmaps.length>0){z.__webglFramebuffer=[];for(let Z=0;Z<T.mipmaps.length;Z++)z.__webglFramebuffer[Z]=r.createFramebuffer()}else z.__webglFramebuffer=r.createFramebuffer();if(mt)for(let Z=0,K=j.length;Z<K;Z++){let pt=i.get(j[Z]);pt.__webglTexture===void 0&&(pt.__webglTexture=r.createTexture(),a.memory.textures++)}if(R.samples>0&&ct(R)===!1){z.__webglMultisampledFramebuffer=r.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(r.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let Z=0;Z<j.length;Z++){let K=j[Z];z.__webglColorRenderbuffer[Z]=r.createRenderbuffer(),r.bindRenderbuffer(r.RENDERBUFFER,z.__webglColorRenderbuffer[Z]);let pt=s.convert(K.format,K.colorSpace),Lt=s.convert(K.type),L=M(K.internalFormat,pt,Lt,K.normalized,K.colorSpace,R.isXRRenderTarget===!0),X=Be(R);r.renderbufferStorageMultisample(r.RENDERBUFFER,X,L,R.width,R.height),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+Z,r.RENDERBUFFER,z.__webglColorRenderbuffer[Z])}r.bindRenderbuffer(r.RENDERBUFFER,null),R.depthBuffer&&(z.__webglDepthRenderbuffer=r.createRenderbuffer(),oe(z.__webglDepthRenderbuffer,R,!0)),e.bindFramebuffer(r.FRAMEBUFFER,null)}}if(ht){e.bindTexture(r.TEXTURE_CUBE_MAP,it.__webglTexture),le(r.TEXTURE_CUBE_MAP,T);for(let Z=0;Z<6;Z++)if(T.mipmaps.length>0)for(let K=0;K<T.mipmaps.length;K++)_t(z.__webglFramebuffer[Z][K],R,T,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+Z,K);else _t(z.__webglFramebuffer[Z],R,T,r.COLOR_ATTACHMENT0,r.TEXTURE_CUBE_MAP_POSITIVE_X+Z,0);S(T)?y(r.TEXTURE_CUBE_MAP):T.mipmaps.length>0&&r.texParameteri(r.TEXTURE_CUBE_MAP,r.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}else if(mt){for(let Z=0,K=j.length;Z<K;Z++){let pt=j[Z],Lt=i.get(pt),L=r.TEXTURE_2D;(R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(L=R.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(L,Lt.__webglTexture),le(L,pt),_t(z.__webglFramebuffer,R,pt,r.COLOR_ATTACHMENT0+Z,L,0),S(pt)&&y(L)}e.unbindTexture()}else{let Z=r.TEXTURE_2D;if((R.isWebGL3DRenderTarget||R.isWebGLArrayRenderTarget)&&(Z=R.isWebGL3DRenderTarget?r.TEXTURE_3D:r.TEXTURE_2D_ARRAY),e.bindTexture(Z,it.__webglTexture),le(Z,T),T.mipmaps.length>0)for(let K=0;K<T.mipmaps.length;K++)_t(z.__webglFramebuffer[K],R,T,r.COLOR_ATTACHMENT0,Z,K);else _t(z.__webglFramebuffer,R,T,r.COLOR_ATTACHMENT0,Z,0);S(T)?y(Z):T.mipmaps.length>0&&r.texParameteri(Z,r.TEXTURE_MAX_LEVEL,T.mipmaps.length-1),e.unbindTexture()}R.depthBuffer&&de(R)}function F(R){let T=R.textures;for(let z=0,it=T.length;z<it;z++){let j=T[z];if(S(j)&&j.mipmapsAutoUpdate===!0){let ht=b(R),mt=i.get(j).__webglTexture;e.bindTexture(ht,mt),y(ht),e.unbindTexture()}}}let ni=[];function pe(R){if(R.samples>0){if(ct(R)===!1){let T=R.textures,z=R.width,it=R.height,j=r.COLOR_BUFFER_BIT,ht=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT,mt=i.get(R),Z=T.length>1;if(Z)for(let pt=0;pt<T.length;pt++)e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+pt,r.RENDERBUFFER,null),e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+pt,r.TEXTURE_2D,null,0);e.bindFramebuffer(r.READ_FRAMEBUFFER,mt.__webglMultisampledFramebuffer),R.texture.mipmaps.length>0?e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglFramebuffer[0]):e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglFramebuffer);for(let pt=0;pt<T.length;pt++){if(R.resolveDepthBuffer&&(R.depthBuffer&&(j|=r.DEPTH_BUFFER_BIT),R.stencilBuffer&&R.resolveStencilBuffer&&(j|=r.STENCIL_BUFFER_BIT)),Z){r.framebufferRenderbuffer(r.READ_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.RENDERBUFFER,mt.__webglColorRenderbuffer[pt]);let Lt=i.get(T[pt]).__webglTexture;r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0,r.TEXTURE_2D,Lt,0)}r.blitFramebuffer(0,0,z,it,0,0,z,it,j,r.NEAREST),l===!0&&(ni.length=0,ni.push(r.COLOR_ATTACHMENT0+pt),R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&ni.push(ht),r.invalidateFramebuffer(r.READ_FRAMEBUFFER,ni))}if(e.bindFramebuffer(r.READ_FRAMEBUFFER,null),e.bindFramebuffer(r.DRAW_FRAMEBUFFER,null),Z)for(let pt=0;pt<T.length;pt++){e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglMultisampledFramebuffer),r.framebufferRenderbuffer(r.FRAMEBUFFER,r.COLOR_ATTACHMENT0+pt,r.RENDERBUFFER,mt.__webglColorRenderbuffer[pt]);let Lt=i.get(T[pt]).__webglTexture;e.bindFramebuffer(r.FRAMEBUFFER,mt.__webglFramebuffer),r.framebufferTexture2D(r.DRAW_FRAMEBUFFER,r.COLOR_ATTACHMENT0+pt,r.TEXTURE_2D,Lt,0)}e.bindFramebuffer(r.DRAW_FRAMEBUFFER,mt.__webglMultisampledFramebuffer)}else if(R.depthBuffer&&R.storeMultisampledDepthBuffer===!1&&l){let T=R.stencilBuffer?r.DEPTH_STENCIL_ATTACHMENT:r.DEPTH_ATTACHMENT;r.invalidateFramebuffer(r.DRAW_FRAMEBUFFER,[T])}}}function Be(R){return Math.min(n.maxSamples,R.samples)}function ct(R){let T=i.get(R);return R.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&T.__useRenderToTexture!==!1}function $e(R){let T=a.render.frame;h.get(R)!==T&&(h.set(R,T),R.update())}function $t(R,T){let z=R.colorSpace,it=R.format,j=R.type;return R.isCompressedTexture===!0||R.isVideoTexture===!0||z!==Ds&&z!==Jn&&(ge.getTransfer(z)===Pe?(it!==xi||j!==zi)&&St("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ot("WebGLTextures: Unsupported texture color space:",z)),T}function ie(R){return typeof HTMLImageElement<"u"&&R instanceof HTMLImageElement?(c.width=R.naturalWidth||R.width,c.height=R.naturalHeight||R.height):typeof VideoFrame<"u"&&R instanceof VideoFrame?(c.width=R.displayWidth,c.height=R.displayHeight):(c.width=R.width,c.height=R.height),c}this.allocateTextureUnit=Kt,this.resetTextureUnits=tt,this.getTextureUnits=ut,this.setTextureUnits=Et,this.setTexture2D=ft,this.setTexture2DArray=Rt,this.setTexture3D=kt,this.setTextureCube=xt,this.rebindTextures=_e,this.setupRenderTarget=Ce,this.updateRenderTargetMipmap=F,this.updateMultisampleRenderTarget=pe,this.setupDepthRenderbuffer=de,this.setupFrameBufferTexture=_t,this.useMultisampledRTT=ct,this.dispose=G}function Gv(r,t){function e(i,n=Jn){let s,a=ge.getTransfer(n);if(i===zi)return r.UNSIGNED_BYTE;if(i===jl)return r.UNSIGNED_SHORT_4_4_4_4;if(i===Ql)return r.UNSIGNED_SHORT_5_5_5_1;if(i===ff)return r.UNSIGNED_INT_5_9_9_9_REV;if(i===df)return r.UNSIGNED_INT_10F_11F_11F_REV;if(i===hf)return r.BYTE;if(i===uf)return r.SHORT;if(i===Lr)return r.UNSIGNED_SHORT;if(i===Jl)return r.INT;if(i===en)return r.UNSIGNED_INT;if(i===bi)return r.FLOAT;if(i===yi)return r.HALF_FLOAT;if(i===pf)return r.ALPHA;if(i===mf)return r.RGB;if(i===xi)return r.RGBA;if(i===En)return r.DEPTH_COMPONENT;if(i===Nn)return r.DEPTH_STENCIL;if(i===Dr)return r.RED;if(i===Qa)return r.RED_INTEGER;if(i===ms)return r.RG;if(i===tc)return r.RG_INTEGER;if(i===ec)return r.RGBA_INTEGER;if(i===to||i===eo||i===io||i===no)if(a===Pe)if(s=t.get("WEBGL_compressed_texture_s3tc_srgb"),s!==null){if(i===to)return s.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(i===eo)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(i===io)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(i===no)return s.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(s=t.get("WEBGL_compressed_texture_s3tc"),s!==null){if(i===to)return s.COMPRESSED_RGB_S3TC_DXT1_EXT;if(i===eo)return s.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(i===io)return s.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(i===no)return s.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(i===ic||i===nc||i===sc||i===rc)if(s=t.get("WEBGL_compressed_texture_pvrtc"),s!==null){if(i===ic)return s.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(i===nc)return s.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(i===sc)return s.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(i===rc)return s.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(i===ac||i===oc||i===lc||i===cc||i===hc||i===so||i===uc)if(s=t.get("WEBGL_compressed_texture_etc"),s!==null){if(i===ac||i===oc)return a===Pe?s.COMPRESSED_SRGB8_ETC2:s.COMPRESSED_RGB8_ETC2;if(i===lc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:s.COMPRESSED_RGBA8_ETC2_EAC;if(i===cc)return s.COMPRESSED_R11_EAC;if(i===hc)return s.COMPRESSED_SIGNED_R11_EAC;if(i===so)return s.COMPRESSED_RG11_EAC;if(i===uc)return s.COMPRESSED_SIGNED_RG11_EAC}else return null;if(i===fc||i===dc||i===pc||i===mc||i===gc||i===vc||i===xc||i===_c||i===yc||i===Sc||i===Mc||i===bc||i===wc||i===Tc)if(s=t.get("WEBGL_compressed_texture_astc"),s!==null){if(i===fc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:s.COMPRESSED_RGBA_ASTC_4x4_KHR;if(i===dc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:s.COMPRESSED_RGBA_ASTC_5x4_KHR;if(i===pc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:s.COMPRESSED_RGBA_ASTC_5x5_KHR;if(i===mc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:s.COMPRESSED_RGBA_ASTC_6x5_KHR;if(i===gc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:s.COMPRESSED_RGBA_ASTC_6x6_KHR;if(i===vc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:s.COMPRESSED_RGBA_ASTC_8x5_KHR;if(i===xc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:s.COMPRESSED_RGBA_ASTC_8x6_KHR;if(i===_c)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:s.COMPRESSED_RGBA_ASTC_8x8_KHR;if(i===yc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:s.COMPRESSED_RGBA_ASTC_10x5_KHR;if(i===Sc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:s.COMPRESSED_RGBA_ASTC_10x6_KHR;if(i===Mc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:s.COMPRESSED_RGBA_ASTC_10x8_KHR;if(i===bc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:s.COMPRESSED_RGBA_ASTC_10x10_KHR;if(i===wc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:s.COMPRESSED_RGBA_ASTC_12x10_KHR;if(i===Tc)return a===Pe?s.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:s.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(i===Ec||i===Ac||i===Rc)if(s=t.get("EXT_texture_compression_bptc"),s!==null){if(i===Ec)return a===Pe?s.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:s.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(i===Ac)return s.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(i===Rc)return s.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(i===Cc||i===Ic||i===ro||i===Pc)if(s=t.get("EXT_texture_compression_rgtc"),s!==null){if(i===Cc)return s.COMPRESSED_RED_RGTC1_EXT;if(i===Ic)return s.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(i===ro)return s.COMPRESSED_RED_GREEN_RGTC2_EXT;if(i===Pc)return s.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return i===Ys?r.UNSIGNED_INT_24_8:r[i]!==void 0?r[i]:null}return{convert:e}}var hw=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,uw=`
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

}`,$p=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let i=new Ca(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=i}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,i=new Le({vertexShader:hw,fragmentShader:uw,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new fe(new Cn(20,20),i)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Jp=class extends Gi{constructor(t,e){super();let i=this,n=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,g=typeof XRWebGLBinding<"u",m=new $p,v={},_=e.getContextAttributes(),S=null,y=null,b=[],M=[],x=new J,w=null,P=null,A=new Xe;A.viewport=new ae;let C=new Xe;C.viewport=new ae;let N=[A,C],U=new Hl,O=null,G=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let ft=b[Y];return ft===void 0&&(ft=new gr,b[Y]=ft),ft.getTargetRaySpace()},this.getControllerGrip=function(Y){let ft=b[Y];return ft===void 0&&(ft=new gr,b[Y]=ft),ft.getGripSpace()},this.getHand=function(Y){let ft=b[Y];return ft===void 0&&(ft=new gr,b[Y]=ft),ft.getHandSpace()};function q(Y){let ft=M.indexOf(Y.inputSource);if(ft===-1)return;let Rt=b[ft];Rt!==void 0&&(Rt.update(Y.inputSource,Y.frame,c||a),Rt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function k(){n.removeEventListener("select",q),n.removeEventListener("selectstart",q),n.removeEventListener("selectend",q),n.removeEventListener("squeeze",q),n.removeEventListener("squeezestart",q),n.removeEventListener("squeezeend",q),n.removeEventListener("end",k),n.removeEventListener("inputsourceschange",Q);for(let Y=0;Y<b.length;Y++){let ft=M[Y];ft!==null&&(M[Y]=null,b[Y].disconnect(ft))}O=null,G=null,m.reset();for(let Y in v)delete v[Y];if(t.setRenderTarget(S),d=null,f=null,u=null,n=null,y=null,Kt.stop(),i.isPresenting=!1,t.setPixelRatio(w),t.setSize(x.width,x.height,!1),P!==null){let Y=P.camera;Y.fov=P.fov,Y.zoom=P.zoom,Y.updateProjectionMatrix(),P=null}i.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){s=Y,i.isPresenting===!0&&St("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){o=Y,i.isPresenting===!0&&St("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(Y){c=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&g&&(u=new XRWebGLBinding(n,e)),u},this.getFrame=function(){return p},this.getSession=function(){return n},this.setSession=async function(Y){if(n=Y,n!==null){if(S=t.getRenderTarget(),n.addEventListener("select",q),n.addEventListener("selectstart",q),n.addEventListener("selectend",q),n.addEventListener("squeeze",q),n.addEventListener("squeezestart",q),n.addEventListener("squeezeend",q),n.addEventListener("end",k),n.addEventListener("inputsourceschange",Q),_.xrCompatible!==!0&&await e.makeXRCompatible(),w=t.getPixelRatio(),t.getSize(x),g&&"createProjectionLayer"in XRWebGLBinding.prototype){let Rt=null,kt=null,xt=null;_.depth&&(xt=_.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,Rt=_.stencil?Nn:En,kt=_.stencil?Ys:en);let Gt={colorFormat:e.RGBA8,depthFormat:xt,scaleFactor:s};u=this.getBinding(),f=u.createProjectionLayer(Gt),n.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),y=new Ze(f.textureWidth,f.textureHeight,{format:xi,type:zi,depthTexture:new qn(f.textureWidth,f.textureHeight,kt,void 0,void 0,void 0,void 0,void 0,void 0,Rt),stencilBuffer:_.stencil,colorSpace:t.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let Rt={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(n,e,Rt),n.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),y=new Ze(d.framebufferWidth,d.framebufferHeight,{format:xi,type:zi,colorSpace:t.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await n.requestReferenceSpace(o),Kt.setContext(n),Kt.start(),i.isPresenting=!0,i.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(n!==null)return n.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function Q(Y){for(let ft=0;ft<Y.removed.length;ft++){let Rt=Y.removed[ft],kt=M.indexOf(Rt);kt>=0&&(M[kt]=null,b[kt].disconnect(Rt))}for(let ft=0;ft<Y.added.length;ft++){let Rt=Y.added[ft],kt=M.indexOf(Rt);if(kt===-1){for(let Gt=0;Gt<b.length;Gt++)if(Gt>=M.length){M.push(Rt),kt=Gt;break}else if(M[Gt]===null){M[Gt]=Rt,kt=Gt;break}if(kt===-1)break}let xt=b[kt];xt&&xt.connect(Rt)}}function V(Y,ft){ft===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(ft.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(n===null)return;let ft=Y.near,Rt=Y.far;m.texture!==null&&(m.depthNear>0&&(ft=m.depthNear),m.depthFar>0&&(Rt=m.depthFar)),U.near=C.near=A.near=ft,U.far=C.far=A.far=Rt,(O!==U.near||G!==U.far)&&(n.updateRenderState({depthNear:U.near,depthFar:U.far}),O=U.near,G=U.far),U.layers.mask=Y.layers.mask|6,A.layers.mask=U.layers.mask&-5,C.layers.mask=U.layers.mask&-3;let kt=Y.parent,xt=U.cameras;V(U,kt);for(let Gt=0;Gt<xt.length;Gt++)V(xt[Gt],kt);U.projectionMatrix.copy(A.projectionMatrix),U.projectionMatrixInverse.copy(A.projectionMatrixInverse),P===null&&Y.isPerspectiveCamera&&(P={camera:Y,fov:Y.fov,zoom:Y.zoom}),tt(Y,U,kt)};function tt(Y,ft,Rt){Rt===null?Y.matrix.copy(ft.matrixWorld):(Y.matrix.copy(Rt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(ft.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(ft.projectionMatrix),Y.projectionMatrixInverse.copy(ft.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=fr*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return U},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(Y){l=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(U)},this.getCameraTexture=function(Y){return v[Y]};let ut=null;function Et(Y,ft){if(h=ft.getViewerPose(c||a),p=ft,h!==null){let Rt=h.views;d!==null&&(t.setRenderTargetFramebuffer(y,d.framebuffer),t.setRenderTarget(y));let kt=!1;Rt.length!==U.cameras.length&&(U.cameras.length=0,kt=!0);for(let qt=0;qt<Rt.length;qt++){let le=Rt[qt],xe=null;if(d!==null)xe=d.getViewport(le);else{let dt=u.getViewSubImage(f,le);xe=dt.viewport,qt===0&&(t.setRenderTargetTextures(y,dt.colorTexture,dt.depthStencilTexture),t.setRenderTarget(y))}let et=N[qt];et===void 0&&(et=new Xe,et.layers.enable(qt),et.viewport=new ae,N[qt]=et),et.matrix.fromArray(le.transform.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale),et.projectionMatrix.fromArray(le.projectionMatrix),et.projectionMatrixInverse.copy(et.projectionMatrix).invert(),et.viewport.set(xe.x,xe.y,xe.width,xe.height),qt===0&&(U.matrix.copy(et.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),kt===!0&&U.cameras.push(et)}let xt=n.enabledFeatures;if(xt&&xt.includes("depth-sensing")&&n.depthUsage=="gpu-optimized"&&g){u=i.getBinding();let qt=u.getDepthInformation(Rt[0]);qt&&qt.isValid&&qt.texture&&m.init(qt,n.renderState)}if(xt&&xt.includes("camera-access")&&g){t.state.unbindTexture(),u=i.getBinding();for(let qt=0;qt<Rt.length;qt++){let le=Rt[qt].camera;if(le){let xe=v[le];xe||(xe=new Ca,v[le]=xe);let et=u.getCameraImage(le);xe.sourceTexture=et}}}}for(let Rt=0;Rt<b.length;Rt++){let kt=M[Rt],xt=b[Rt];kt!==null&&xt!==void 0&&xt.update(kt,ft,c||a)}ut&&ut(Y,ft),ft.detectedPlanes&&i.dispatchEvent({type:"planesdetected",data:ft}),p=null}let Kt=new Lv;Kt.setAnimationLoop(Et),this.setAnimationLoop=function(Y){ut=Y},this.dispose=function(){}}},fw=new Jt,Vv=new ne;Vv.set(-1,0,0,0,1,0,0,0,1);function dw(r,t){function e(m,v){m.matrixAutoUpdate===!0&&m.updateMatrix(),v.value.copy(m.matrix)}function i(m,v){v.color.getRGB(m.fogColor.value,Pp(r)),v.isFog?(m.fogNear.value=v.near,m.fogFar.value=v.far):v.isFogExp2&&(m.fogDensity.value=v.density)}function n(m,v,_,S,y){v.isNodeMaterial?v.uniformsNeedUpdate=!1:v.isMeshBasicMaterial?s(m,v):v.isMeshLambertMaterial?(s(m,v),v.envMap&&(m.envMapIntensity.value=v.envMapIntensity)):v.isMeshToonMaterial?(s(m,v),u(m,v)):v.isMeshPhongMaterial?(s(m,v),h(m,v),v.envMap&&(m.envMapIntensity.value=v.envMapIntensity)):v.isMeshStandardMaterial?(s(m,v),f(m,v),v.isMeshPhysicalMaterial&&d(m,v,y)):v.isMeshMatcapMaterial?(s(m,v),p(m,v)):v.isMeshDepthMaterial?s(m,v):v.isMeshDistanceMaterial?(s(m,v),g(m,v)):v.isMeshNormalMaterial?s(m,v):v.isLineBasicMaterial?(a(m,v),v.isLineDashedMaterial&&o(m,v)):v.isPointsMaterial?l(m,v,_,S):v.isSpriteMaterial?c(m,v):v.isShadowMaterial?(m.color.value.copy(v.color),m.opacity.value=v.opacity):v.isShaderMaterial&&(v.uniformsNeedUpdate=!1)}function s(m,v){m.opacity.value=v.opacity,v.color&&m.diffuse.value.copy(v.color),v.emissive&&m.emissive.value.copy(v.emissive).multiplyScalar(v.emissiveIntensity),v.map&&(m.map.value=v.map,e(v.map,m.mapTransform)),v.alphaMap&&(m.alphaMap.value=v.alphaMap,e(v.alphaMap,m.alphaMapTransform)),v.bumpMap&&(m.bumpMap.value=v.bumpMap,e(v.bumpMap,m.bumpMapTransform),m.bumpScale.value=v.bumpScale,v.side===hi&&(m.bumpScale.value*=-1)),v.normalMap&&(m.normalMap.value=v.normalMap,e(v.normalMap,m.normalMapTransform),m.normalScale.value.copy(v.normalScale),v.side===hi&&m.normalScale.value.negate()),v.displacementMap&&(m.displacementMap.value=v.displacementMap,e(v.displacementMap,m.displacementMapTransform),m.displacementScale.value=v.displacementScale,m.displacementBias.value=v.displacementBias),v.emissiveMap&&(m.emissiveMap.value=v.emissiveMap,e(v.emissiveMap,m.emissiveMapTransform)),v.specularMap&&(m.specularMap.value=v.specularMap,e(v.specularMap,m.specularMapTransform)),v.alphaTest>0&&(m.alphaTest.value=v.alphaTest);let _=t.get(v),S=_.envMap,y=_.envMapRotation;S&&(m.envMap.value=S,m.envMapRotation.value.setFromMatrix4(fw.makeRotationFromEuler(y)).transpose(),S.isCubeTexture&&S.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Vv),m.reflectivity.value=v.reflectivity,m.ior.value=v.ior,m.refractionRatio.value=v.refractionRatio),v.lightMap&&(m.lightMap.value=v.lightMap,m.lightMapIntensity.value=v.lightMapIntensity,e(v.lightMap,m.lightMapTransform)),v.aoMap&&(m.aoMap.value=v.aoMap,m.aoMapIntensity.value=v.aoMapIntensity,e(v.aoMap,m.aoMapTransform))}function a(m,v){m.diffuse.value.copy(v.color),m.opacity.value=v.opacity,v.map&&(m.map.value=v.map,e(v.map,m.mapTransform))}function o(m,v){m.dashSize.value=v.dashSize,m.totalSize.value=v.dashSize+v.gapSize,m.scale.value=v.scale}function l(m,v,_,S){m.diffuse.value.copy(v.color),m.opacity.value=v.opacity,m.size.value=v.size*_,m.scale.value=S*.5,v.map&&(m.map.value=v.map,e(v.map,m.uvTransform)),v.alphaMap&&(m.alphaMap.value=v.alphaMap,e(v.alphaMap,m.alphaMapTransform)),v.alphaTest>0&&(m.alphaTest.value=v.alphaTest)}function c(m,v){m.diffuse.value.copy(v.color),m.opacity.value=v.opacity,m.rotation.value=v.rotation,v.map&&(m.map.value=v.map,e(v.map,m.mapTransform)),v.alphaMap&&(m.alphaMap.value=v.alphaMap,e(v.alphaMap,m.alphaMapTransform)),v.alphaTest>0&&(m.alphaTest.value=v.alphaTest)}function h(m,v){m.specular.value.copy(v.specular),m.shininess.value=Math.max(v.shininess,1e-4)}function u(m,v){v.gradientMap&&(m.gradientMap.value=v.gradientMap)}function f(m,v){m.metalness.value=v.metalness,v.metalnessMap&&(m.metalnessMap.value=v.metalnessMap,e(v.metalnessMap,m.metalnessMapTransform)),m.roughness.value=v.roughness,v.roughnessMap&&(m.roughnessMap.value=v.roughnessMap,e(v.roughnessMap,m.roughnessMapTransform)),v.envMap&&(m.envMapIntensity.value=v.envMapIntensity)}function d(m,v,_){m.ior.value=v.ior,v.diffuseRoughness>0&&(m.diffuseRoughness.value=v.diffuseRoughness,v.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=v.diffuseRoughnessMap,e(v.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),v.sheen>0&&(m.sheenColor.value.copy(v.sheenColor).multiplyScalar(v.sheen),m.sheenRoughness.value=v.sheenRoughness,v.sheenColorMap&&(m.sheenColorMap.value=v.sheenColorMap,e(v.sheenColorMap,m.sheenColorMapTransform)),v.sheenRoughnessMap&&(m.sheenRoughnessMap.value=v.sheenRoughnessMap,e(v.sheenRoughnessMap,m.sheenRoughnessMapTransform))),v.clearcoat>0&&(m.clearcoat.value=v.clearcoat,m.clearcoatRoughness.value=v.clearcoatRoughness,v.clearcoatMap&&(m.clearcoatMap.value=v.clearcoatMap,e(v.clearcoatMap,m.clearcoatMapTransform)),v.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=v.clearcoatRoughnessMap,e(v.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),v.clearcoatNormalMap&&(m.clearcoatNormalMap.value=v.clearcoatNormalMap,e(v.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(v.clearcoatNormalScale),v.side===hi&&m.clearcoatNormalScale.value.negate())),v.dispersion>0&&(m.dispersion.value=v.dispersion),v.retroreflectivity>0&&(m.retroreflectivity.value=v.retroreflectivity),v.iridescence>0&&(m.iridescence.value=v.iridescence,m.iridescenceIOR.value=v.iridescenceIOR,m.iridescenceThicknessMinimum.value=v.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=v.iridescenceThicknessMaximum,v.iridescenceMap&&(m.iridescenceMap.value=v.iridescenceMap,e(v.iridescenceMap,m.iridescenceMapTransform)),v.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=v.iridescenceThicknessMap,e(v.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),v.transmission>0&&(m.transmission.value=v.transmission,m.transmissionSamplerMap.value=_.texture,m.transmissionSamplerSize.value.set(_.width,_.height),v.transmissionMap&&(m.transmissionMap.value=v.transmissionMap,e(v.transmissionMap,m.transmissionMapTransform)),m.thickness.value=v.thickness,v.thicknessMap&&(m.thicknessMap.value=v.thicknessMap,e(v.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=v.attenuationDistance,m.attenuationColor.value.copy(v.attenuationColor)),v.anisotropy>0&&(m.anisotropyVector.value.set(v.anisotropy*Math.cos(v.anisotropyRotation),v.anisotropy*Math.sin(v.anisotropyRotation)),v.anisotropyMap&&(m.anisotropyMap.value=v.anisotropyMap,e(v.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=v.specularIntensity,m.specularColor.value.copy(v.specularColor),v.specularColorMap&&(m.specularColorMap.value=v.specularColorMap,e(v.specularColorMap,m.specularColorMapTransform)),v.specularIntensityMap&&(m.specularIntensityMap.value=v.specularIntensityMap,e(v.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,v){v.matcap&&(m.matcap.value=v.matcap)}function g(m,v){let _=t.get(v).light;m.referencePosition.value.setFromMatrixPosition(_.matrixWorld),m.nearDistance.value=_.shadow.camera.near,m.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:i,refreshMaterialUniforms:n}}function pw(r,t,e,i){let n={},s={};function a(_,S){let y=S.program;i.uniformBlockBinding(_,y,n[_.id])}function o(_,S){let y=n[_.id];y===void 0&&(p(_),y=l(_),n[_.id]=y,_.addEventListener("dispose",m));let b=S.program;i.updateUBOMapping(_,b);let M=t.render.frame;s[_.id]!==M&&(c(_),s[_.id]=M)}function l(_){let S=r.createBuffer(),y=_.__size,b=_.usage;return r.bindBuffer(r.UNIFORM_BUFFER,S),r.bufferData(r.UNIFORM_BUFFER,y,b),r.bindBuffer(r.UNIFORM_BUFFER,null),S}function c(_){let S=n[_.id],y=_.uniforms,b=_.__cache;r.bindBuffer(r.UNIFORM_BUFFER,S);for(let M=0,x=y.length;M<x;M++){let w=y[M];if(Array.isArray(w))for(let P=0,A=w.length;P<A;P++)h(w[P],M,P,b);else h(w,M,0,b)}r.bindBuffer(r.UNIFORM_BUFFER,null)}function h(_,S,y,b){if(f(_,S,y,b)===!0){let M=_.__offset,x=_.value;if(Array.isArray(x)){let w=0;for(let P=0;P<x.length;P++){let A=x[P],C=g(A,!0);u(A,_.__data,w),w+=C.storage/Float32Array.BYTES_PER_ELEMENT}}else u(x,_.__data,0);r.bufferSubData(r.UNIFORM_BUFFER,M,_.__data)}}function u(_,S,y){typeof _=="number"||typeof _=="boolean"?S[y]=_:_.isMatrix3?(S[y]=_.elements[0],S[y+1]=_.elements[1],S[y+2]=_.elements[2],S[y+3]=0,S[y+4]=_.elements[3],S[y+5]=_.elements[4],S[y+6]=_.elements[5],S[y+7]=0,S[y+8]=_.elements[6],S[y+9]=_.elements[7],S[y+10]=_.elements[8],S[y+11]=0):ArrayBuffer.isView(_)?S.set(_.subarray(0,S.length-y),y):_.toArray(S,y)}function f(_,S,y,b){let M=_.value,x=S+"_"+y;if(Array.isArray(M)){b[x]===void 0&&(b[x]=[]);let w=b[x],P=!1;for(let A=0;A<M.length;A++)d(M[A],w,A)===!0&&(P=!0);return P}return d(M,b,x)}function d(_,S,y){if(S[y]===void 0)return typeof _=="number"||typeof _=="boolean"?S[y]=_:ArrayBuffer.isView(_)?S[y]=_.slice():S[y]=_.clone(),!0;{let b=S[y];if(typeof _=="number"||typeof _=="boolean"){if(b!==_)return S[y]=_,!0}else{if(ArrayBuffer.isView(_))return!0;if(b.equals(_)===!1)return b.copy(_),!0}}return!1}function p(_){let S=_.uniforms,y=0,b=16;for(let x=0,w=S.length;x<w;x++){let P=Array.isArray(S[x])?S[x]:[S[x]];for(let A=0,C=P.length;A<C;A++){let N=P[A],U=Array.isArray(N.value)?N.value:[N.value],O=Array.isArray(S[x])||Array.isArray(N.value),G=y;for(let k=0,Q=U.length;k<Q;k++){let V=U[k],tt=g(V,O),ut=y%b,Et=ut%tt.boundary,Kt=ut+Et;y+=Et,Kt!==0&&b-Kt<tt.storage&&(y+=b-Kt),k===0&&(G=y),y+=tt.storage}let q=N.type==="int"?Int32Array:N.type==="uint"?Uint32Array:Float32Array;N.__data=new q((y-G)/Float32Array.BYTES_PER_ELEMENT),N.__offset=G}}let M=y%b;return M>0&&(y+=b-M),_.__size=y,_.__cache={},this}function g(_,S){let y={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(y.boundary=4,y.storage=4):_.isVector2?(y.boundary=8,y.storage=8):_.isVector3||_.isColor?(y.boundary=16,y.storage=12):_.isVector4?(y.boundary=16,y.storage=16):_.isMatrix3?(y.boundary=16,y.storage=48):_.isMatrix4?(y.boundary=16,y.storage=64):_.isTexture?St("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(_)?(y.boundary=16,y.storage=_.byteLength):St("WebGLRenderer: Unsupported uniform value type.",_),S===!0&&(y.boundary=16,y.storage=Math.ceil(y.storage/16)*16),y}function m(_){let S=_.target;S.removeEventListener("dispose",m),r.deleteBuffer(n[S.id]),delete n[S.id],delete s[S.id]}function v(){for(let _ in n)r.deleteBuffer(n[_]);n={},s={}}return{bind:a,update:o,dispose:v}}var mw=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),jn=null;function gw(){return jn===null&&(jn=new li(mw,16,16,ms,yi),jn.name="DFG_LUT",jn.minFilter=Me,jn.magFilter=Me,jn.wrapS=Fi,jn.wrapT=Fi,jn.generateMipmaps=!1,jn.needsUpdate=!0),jn}var Oc=class{constructor(t={}){let{canvas:e=Ep(),context:i=null,depth:n=!0,stencil:s=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=zi}=t;this.isWebGLRenderer=!0;let p;if(i!==null){if(typeof WebGLRenderingContext<"u"&&i instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=i.getContextAttributes().alpha}else p=a;let g=d,m=new Set([ec,tc,Qa]),v=new Set([zi,en,Lr,Ys,jl,Ql]),_=new Uint32Array(4),S=new Int32Array(4),y={textures:[],min:[],max:[],resolution:[],intensity:[]},b=null,M=null,x=[],w=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=Qi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let A=this,C=!1,N=null,U=null,O=null,G=null;this._outputColorSpace=Ui;let q=0,k=0,Q=null,V=-1,tt=null,ut=new ae,Et=new ae,Kt=null,Y=new lt(0),ft=0,Rt=e.width,kt=e.height,xt=1,Gt=null,ze=null,qt=new ae(0,0,Rt,kt),le=new ae(0,0,Rt,kt),xe=!1,et=new Wn,dt=new Ea,ot=!1,It=!1,_t=new Jt,oe=new I,Ht=new ae,de={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},_e=!1;function Ce(){return Q===null?xt:1}let F=i;function ni(E,D){return e.getContext(E,D)}let pe,Be,ct,$e,$t,ie,R,T,z,it,j,ht,mt,Z,K,pt,Lt,L,X,nt,at,yt,Mt;try{let E={alpha:!0,depth:n,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ce,!1),e.addEventListener("webglcontextrestored",Bt,!1),e.addEventListener("webglcontextcreationerror",bt,!1),F===null){let D="webgl2";if(F=ni(D,E),F===null)throw ni(D)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}te()}catch(E){throw e.removeEventListener("webglcontextlost",ce,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),Ot("WebGLRenderer: "+E.message),E}function te(){pe=new RM(F),pe.init(),at=new Gv(F,pe),Be=new vM(F,pe,t,at),ct=new lw(F,pe),Be.reversedDepthBuffer&&f&&ct.buffers.depth.setReversed(!0),U=F.createFramebuffer(),O=F.createFramebuffer(),G=F.createFramebuffer(),$e=new PM(F),$t=new Zb,ie=new cw(F,pe,ct,$t,Be,at,$e),R=new AM(A),T=new Iy(F),yt=new mM(F,T),z=new CM(F,T,$e,yt),it=new DM(F,z,T,yt,$e),L=new LM(F,Be,ie),K=new xM($t),j=new Yb(A,R,pe,Be,yt,K),ht=new dw(A,$t),mt=new $b,Z=new iw(pe),Lt=new pM(A,R,ct,it,p,l),pt=new ow(A,it,Be),Mt=new pw(F,$e,Be,ct),X=new gM(F,pe,$e),nt=new IM(F,pe,$e),$e.programs=j.programs,A.capabilities=Be,A.extensions=pe,A.properties=$t,A.renderLists=mt,A.shadowMap=pt,A.state=ct,A.info=$e}g!==zi&&(P=new UM(g,e.width,e.height,o,n,s));let st=new Jp(A,F);this.xr=st,this.getContext=function(){return F},this.getContextAttributes=function(){return F.getContextAttributes()},this.forceContextLoss=function(){let E=pe.get("WEBGL_lose_context");E&&E.loseContext()},this.forceContextRestore=function(){let E=pe.get("WEBGL_lose_context");E&&E.restoreContext()},this.getPixelRatio=function(){return xt},this.setPixelRatio=function(E){E===void 0||E===xt||(xt=E,this.setSize(Rt,kt,!1))},this.getSize=function(E){return E.set(Rt,kt)},this.setSize=function(E,D,W=!0){if(st.isPresenting){St("WebGLRenderer: Can't change size while VR device is presenting.");return}Rt=E,kt=D,e.width=Math.floor(E*xt),e.height=Math.floor(D*xt),W===!0&&(e.style.width=E+"px",e.style.height=D+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,E,D)},this.getDrawingBufferSize=function(E){return E.set(Rt*xt,kt*xt).floor()},this.setDrawingBufferSize=function(E,D,W){Rt=E,kt=D,xt=W,e.width=Math.floor(E*W),e.height=Math.floor(D*W),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,E,D)},this.setEffects=function(E){if(g===zi){Ot("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(E){for(let D=0;D<E.length;D++)if(E[D].isOutputPass===!0){St("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(E||[])},this.getCurrentViewport=function(E){return E.copy(ut)},this.getViewport=function(E){return E.copy(qt)},this.setViewport=function(E,D,W,B){E.isVector4?qt.set(E.x,E.y,E.z,E.w):qt.set(E,D,W,B),ct.viewport(ut.copy(qt).multiplyScalar(Ce()).round())},this.getScissor=function(E){return E.copy(le)},this.setScissor=function(E,D,W,B){E.isVector4?le.set(E.x,E.y,E.z,E.w):le.set(E,D,W,B),ct.scissor(Et.copy(le).multiplyScalar(Ce()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(E){ct.setScissorTest(xe=E)},this.setOpaqueSort=function(E){Gt=E},this.setTransparentSort=function(E){ze=E},this.getClearColor=function(E){return E.copy(Lt.getClearColor())},this.setClearColor=function(){Lt.setClearColor(...arguments)},this.getClearAlpha=function(){return Lt.getClearAlpha()},this.setClearAlpha=function(){Lt.setClearAlpha(...arguments)},this.clear=function(E=!0,D=!0,W=!0){let B=0;if(E){let H=!1;if(Q!==null){let gt=Q.texture.format;H=m.has(gt)}if(H){let gt=Q.texture.type,Ut=v.has(gt),vt=Lt.getClearColor(),At=Lt.getClearAlpha(),Xt=vt.r,ee=vt.g,ye=vt.b;Ut?(_[0]=Xt,_[1]=ee,_[2]=ye,_[3]=At,F.clearBufferuiv(F.COLOR,0,_)):(S[0]=Xt,S[1]=ee,S[2]=ye,S[3]=At,F.clearBufferiv(F.COLOR,0,S))}else B|=F.COLOR_BUFFER_BIT}D&&(B|=F.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),W&&(B|=F.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),B!==0&&F.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(E){E.setRenderer(this),N=E},this.dispose=function(){e.removeEventListener("webglcontextlost",ce,!1),e.removeEventListener("webglcontextrestored",Bt,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),P!==null&&P.dispose(),Lt.dispose(),mt.dispose(),Z.dispose(),ie.dispose(),$t.dispose(),R.dispose(),it.dispose(),z.dispose(),yt.dispose(),Mt.dispose(),j.dispose(),st.dispose(),st.removeEventListener("sessionstart",Tm),st.removeEventListener("sessionend",Em),$s.stop()};function ce(E){E.preventDefault(),ya("WebGLRenderer: Context Lost."),C=!0}function Bt(){ya("WebGLRenderer: Context Restored."),C=!1;let E=$e.autoReset,D=pt.enabled,W=pt.autoUpdate,B=pt.needsUpdate,H=pt.type;te(),$e.autoReset=E,pt.enabled=D,pt.autoUpdate=W,pt.needsUpdate=B,pt.type=H}function bt(E){Ot("WebGLRenderer: A WebGL context could not be created. Reason: ",E.statusMessage)}function ue(E){let D=E.target;D.removeEventListener("dispose",ue),si(D)}function si(E){xn(E),$t.remove(E)}function xn(E){let D=$t.get(E).programs;D!==void 0&&(D.forEach(function(W){j.releaseProgram(W)}),(E.isShaderMaterial||E.isNodeMaterial)&&j.releaseShaderCache(E))}this.renderBufferDirect=function(E,D,W,B,H,gt){D===null&&(D=de);let Ut=H.isMesh&&H.matrixWorld.determinantAffine()<0,vt=Rx(E,D,W,B,H);ct.setMaterial(B,Ut);let At=W.index,Xt=1;if(B.wireframe===!0){if(At=z.getWireframeAttribute(W),At===void 0)return;Xt=2}let ee=W.drawRange,ye=W.attributes.position,zt=ee.start*Xt,me=(ee.start+ee.count)*Xt;gt!==null&&(zt=Math.max(zt,gt.start*Xt),me=Math.min(me,(gt.start+gt.count)*Xt)),At!==null?(zt=Math.max(zt,0),me=Math.min(me,At.count)):ye!=null&&(zt=Math.max(zt,0),me=Math.min(me,ye.count));let Je=me-zt;if(Je<0||Je===1/0)return;yt.setup(H,B,vt,W,At);let Ge,ke=X;if(At!==null&&(Ge=T.get(At),ke=nt,ke.setIndex(Ge)),H.isMesh)B.wireframe===!0?(ct.setLineWidth(B.wireframeLinewidth*Ce()),ke.setMode(F.LINES)):ke.setMode(F.TRIANGLES);else if(H.isLine){let Ti=B.linewidth;Ti===void 0&&(Ti=1),ct.setLineWidth(Ti*Ce()),H.isLineSegments?ke.setMode(F.LINES):H.isLineLoop?ke.setMode(F.LINE_LOOP):ke.setMode(F.LINE_STRIP)}else H.isPoints?ke.setMode(F.POINTS):H.isSprite&&ke.setMode(F.TRIANGLES);if(H.isBatchedMesh)if(pe.get("WEBGL_multi_draw"))ke.renderMultiDraw(H._multiDrawStarts,H._multiDrawCounts,H._multiDrawCount);else{let Ti=H._multiDrawStarts,Ft=H._multiDrawCounts,Di=H._multiDrawCount,Ie=At?T.get(At).bytesPerElement:1,Js=$t.get(B).currentProgram.getUniforms();for(let Ei=0;Ei<Di;Ei++)Js.setValue(F,"_gl_DrawID",Ei),ke.render(Ti[Ei]/Ie,Ft[Ei])}else if(H.isInstancedMesh)ke.renderInstances(zt,Je,H.count);else if(W.isInstancedBufferGeometry){let Ti=W._maxInstanceCount!==void 0?W._maxInstanceCount:1/0,Ft=Math.min(W.instanceCount,Ti);ke.renderInstances(zt,Je,Ft)}else ke.render(zt,Je)};function wm(E,D,W,B){N!==null&&E.isNodeMaterial&&N.setObject(B,E),ot===!0&&K.setState(E,W,!1),E.transparent===!0&&E.side===pi&&E.forceSinglePass===!1?(E.side=hi,E.needsUpdate=!0,po(E,D,B),E.side=Dn,E.needsUpdate=!0,po(E,D,B),E.side=pi):po(E,D,B)}this.compile=function(E,D,W=null){W===null&&(W=E),N!==null&&N.renderStart(E,D,W),M=Z.get(W),M.init(D),w.push(M),W.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(M.pushLight(H),H.castShadow&&M.pushShadow(H))}),E!==W&&E.traverseVisible(function(H){H.isLight&&H.layers.test(D.layers)&&(M.pushLight(H),H.castShadow&&M.pushShadow(H))}),M.setupLights(),N!==null&&N.updateLights(M.state.lightsArray),It=this.localClippingEnabled,ot=K.init(this.clippingPlanes,It),ot===!0&&K.setGlobalState(this.clippingPlanes,D),N!==null&&pt.render(M.state.shadowsArray,W,D);let B=new Set;return E.traverse(function(H){if(!(H.isMesh||H.isPoints||H.isLine||H.isSprite))return;let gt=H.material;if(gt)if(Array.isArray(gt))for(let Ut=0;Ut<gt.length;Ut++){let vt=gt[Ut];wm(vt,W,D,H),B.add(vt)}else wm(gt,W,D,H),B.add(gt)}),M=w.pop(),N!==null&&N.renderEnd(),B},this.compileAsync=function(E,D,W=null){let B=this.compile(E,D,W);return new Promise(H=>{function gt(){if(B.forEach(function(Ut){let At=$t.get(Ut).currentProgram;(At===void 0||At.isReady())&&B.delete(Ut)}),B.size===0){H(E);return}setTimeout(gt,10)}pe.get("KHR_parallel_shader_compile")!==null?gt():setTimeout(gt,10)})};let Kf=null;function Ex(E){Kf&&Kf(E)}function Tm(){$s.stop()}function Em(){$s.start()}let $s=new Lv;$s.setAnimationLoop(Ex),typeof self<"u"&&$s.setContext(self),this.setAnimationLoop=function(E){Kf=E,st.setAnimationLoop(E),E===null?$s.stop():$s.start()},st.addEventListener("sessionstart",Tm),st.addEventListener("sessionend",Em),this.render=function(E,D){if(D!==void 0&&D.isCamera!==!0){Ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(C===!0)return;N!==null&&N.renderStart(E,D);let W=st.enabled===!0&&st.isPresenting===!0,B=P!==null&&(Q===null||W)&&P.begin(A,Q);if(E.matrixWorldAutoUpdate===!0&&E.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),st.enabled===!0&&st.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(st.cameraAutoUpdate===!0&&st.updateCamera(D),D=st.getCamera()),E.isScene===!0&&E.onBeforeRender(A,E,D,Q),M=Z.get(E,w.length),M.init(D),M.state.textureUnits=ie.getTextureUnits(),w.push(M),_t.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),D.isArrayCamera?dt.setFromArrayCamera(D):et.setFromProjectionMatrix(_t,Hi,D.reversedDepth),It=this.localClippingEnabled,ot=K.init(this.clippingPlanes,It),b=mt.get(E,x.length),b.init(),x.push(b),this.info.render.frame++,st.enabled===!0&&st.isPresenting===!0){let Ut=A.xr.getDepthSensingMesh();Ut!==null&&$f(Ut,D,-1/0,A.sortObjects)}$f(E,D,0,A.sortObjects),b.finish(),N!==null&&N.updateLights(M.state.lightsArray),A.sortObjects===!0&&b.sort(Gt,ze),_e=st.enabled===!1||st.isPresenting===!1||st.hasDepthSensing()===!1,_e&&Lt.addToRenderList(b,E),this.info.autoReset===!0&&this.info.reset(),ot===!0&&K.beginShadows();let H=M.state.shadowsArray;if(pt.render(H,E,D),ot===!0&&K.endShadows(),(B&&P.hasRenderPass())===!1){let Ut=b.opaque,vt=b.transmissive;if(M.setupLights(),D.isArrayCamera){let At=D.cameras;if(vt.length>0)for(let Xt=0,ee=At.length;Xt<ee;Xt++){let ye=At[Xt];Rm(Ut,vt,E,ye)}_e&&Lt.render(E);for(let Xt=0,ee=At.length;Xt<ee;Xt++){let ye=At[Xt];Am(b,E,ye,ye.viewport)}}else vt.length>0&&Rm(Ut,vt,E,D),_e&&Lt.render(E),Am(b,E,D)}Q!==null&&k===0&&(ie.updateMultisampleRenderTarget(Q),ie.updateRenderTargetMipmap(Q)),B&&P.end(A),E.isScene===!0&&E.onAfterRender(A,E,D),yt.resetDefaultState(),V=-1,tt=null,w.pop(),w.length>0?(M=w[w.length-1],ie.setTextureUnits(M.state.textureUnits),ot===!0&&K.setGlobalState(A.clippingPlanes,M.state.camera)):M=null,x.pop(),x.length>0?b=x[x.length-1]:b=null,N!==null&&N.renderEnd()};function $f(E,D,W,B){if(E.visible===!1)return;if(E.layers.test(D.layers)){if(E.isGroup)W=E.renderOrder;else if(E.isLOD)E.autoUpdate===!0&&E.update(D);else if(E.isLight)M.pushLight(E),E.castShadow&&M.pushShadow(E);else if(E.isSprite){let Ut=D.isArrayCamera?dt:et;if(!E.frustumCulled||E.intersectsFrustum(Ut)){B&&Ht.setFromMatrixPosition(E.matrixWorld).applyMatrix4(_t);let vt=it.update(E),At=E.material;At.visible&&b.push(E,vt,At,W,Ht.z,null,D)}}else if(E.isMesh||E.isLine||E.isPoints){let Ut=D.isArrayCamera?dt:et;if(!E.frustumCulled||E.intersectsFrustum(Ut)){let vt=it.update(E),At=E.material;if(B&&(E.boundingSphere!==void 0?(E.boundingSphere===null&&E.computeBoundingSphere(),Ht.copy(E.boundingSphere.center)):(vt.boundingSphere===null&&vt.computeBoundingSphere(),Ht.copy(vt.boundingSphere.center)),Ht.applyMatrix4(E.matrixWorld).applyMatrix4(_t)),Array.isArray(At)){let Xt=vt.groups;for(let ee=0,ye=Xt.length;ee<ye;ee++){let zt=Xt[ee],me=At[zt.materialIndex];me&&me.visible&&b.push(E,vt,me,W,Ht.z,zt,D)}}else At.visible&&b.push(E,vt,At,W,Ht.z,null,D)}}}let gt=E.children;for(let Ut=0,vt=gt.length;Ut<vt;Ut++)$f(gt[Ut],D,W,B)}function Am(E,D,W,B){let{opaque:H,transmissive:gt,transparent:Ut}=E;M.setupLightsView(W),ot===!0&&K.setGlobalState(A.clippingPlanes,W),B&&ct.viewport(ut.copy(B)),H.length>0&&Yc(H,D,W),gt.length>0&&Yc(gt,D,W),Ut.length>0&&Yc(Ut,D,W),ct.buffers.depth.setTest(!0),ct.buffers.depth.setMask(!0),ct.buffers.color.setMask(!0),ct.setPolygonOffset(!1)}function Rm(E,D,W,B){if((W.isScene===!0?W.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[B.id]===void 0){let zt=pe.has("EXT_color_buffer_half_float")||pe.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[B.id]=new Ze(1,1,{generateMipmaps:!0,type:zt?yi:zi,minFilter:tn,samples:Math.max(4,Be.samples),stencilBuffer:s,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ge.workingColorSpace})}let gt=M.state.transmissionRenderTarget[B.id],Ut=B.viewport||ut;gt.setSize(Ut.z*A.transmissionResolutionScale,Ut.w*A.transmissionResolutionScale);let vt=A.getRenderTarget(),At=A.getActiveCubeFace(),Xt=A.getActiveMipmapLevel();A.setRenderTarget(gt),A.getClearColor(Y),ft=A.getClearAlpha(),ft<1&&A.setClearColor(16777215,.5),A.clear(),_e&&Lt.render(W);let ee=A.toneMapping;A.toneMapping=Qi;let ye=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),M.setupLightsView(B),ot===!0&&K.setGlobalState(A.clippingPlanes,B),Yc(E,W,B),ie.updateMultisampleRenderTarget(gt),ie.updateRenderTargetMipmap(gt),pe.has("WEBGL_multisampled_render_to_texture")===!1){let zt=!1;for(let me=0,Je=D.length;me<Je;me++){let Ge=D[me],{object:ke,geometry:Ti,material:Ft,group:Di}=Ge;if(Ft.side===pi&&ke.layers.test(B.layers)){let Ie=Ft.side;Ft.side=hi,Ft.needsUpdate=!0,Cm(ke,W,B,Ti,Ft,Di),Ft.side=Ie,Ft.needsUpdate=!0,zt=!0}}zt===!0&&(ie.updateMultisampleRenderTarget(gt),ie.updateRenderTargetMipmap(gt))}A.setRenderTarget(vt,At,Xt),A.setClearColor(Y,ft),ye!==void 0&&(B.viewport=ye),A.toneMapping=ee}function Yc(E,D,W){let B=D.isScene===!0?D.overrideMaterial:null;for(let H=0,gt=E.length;H<gt;H++){let Ut=E[H],{object:vt,geometry:At,group:Xt}=Ut,ee=Ut.material;ee.allowOverride===!0&&B!==null&&(ee=B),vt.layers.test(W.layers)&&Cm(vt,D,W,At,ee,Xt)}}function Cm(E,D,W,B,H,gt){N!==null&&H.isNodeMaterial&&N.setObject(E,H),E.onBeforeRender(A,D,W,B,H,gt),E.modelViewMatrix.multiplyMatrices(W.matrixWorldInverse,E.matrixWorld),E.normalMatrix.getNormalMatrix(E.modelViewMatrix),H.onBeforeRender(A,D,W,B,E,gt),H.transparent===!0&&H.side===pi&&H.forceSinglePass===!1?(H.side=hi,H.needsUpdate=!0,A.renderBufferDirect(W,D,B,H,E,gt),H.side=Dn,H.needsUpdate=!0,A.renderBufferDirect(W,D,B,H,E,gt),H.side=pi):A.renderBufferDirect(W,D,B,H,E,gt),E.onAfterRender(A,D,W,B,H,gt)}function Im(E){let D=0;for(let W of E)W.texture!==null&&D++;return D}function po(E,D,W){D.isScene!==!0&&(D=de);let B=$t.get(E),H=M.state.lights,gt=M.state.shadowsArray,Ut=H.state.version,vt=j.getParameters(E,H.state,gt,D,W,M.state.lightProbeGridArray),At=j.getProgramCacheKey(vt),Xt=B.programs;B.environment=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?D.environment:null,B.fog=D.fog;let ee=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap;B.envMap=R.get(E.envMap||B.environment,ee),B.envMapRotation=B.environment!==null&&E.envMap===null?D.environmentRotation:E.envMapRotation,Xt===void 0&&(E.addEventListener("dispose",ue),Xt=new Map,B.programs=Xt,B.programVariants=new Map);let ye=Xt.get(At);if(ye!==void 0){if(B.currentProgram===ye&&B.lightsStateVersion===Ut)return Lm(E,vt),ye}else vt.uniforms=j.getUniforms(E),N!==null&&E.isNodeMaterial&&N.build(E,W,vt),E.onBeforeCompile(vt,A),ye=j.acquireProgram(vt,At),Xt.set(At,ye),B.uniforms=vt.uniforms;let zt=B.uniforms;return(!E.isShaderMaterial&&!E.isRawShaderMaterial||E.clipping===!0)&&(zt.clippingPlanes=K.uniform),Lm(E,vt),B.needsLights=Ix(E),B.lightsStateVersion=Ut,B.needsLights&&(zt.ambientLightColor.value=H.state.ambient,zt.sunLights.value=H.state.sun,zt.sunLightShadows.value=H.state.sunShadow,zt.directionalLights.value=H.state.directional,zt.directionalLightShadows.value=H.state.directionalShadow,zt.spotLights.value=H.state.spot,zt.spotLightShadows.value=H.state.spotShadow,zt.rectAreaLights.value=H.state.rectArea,zt.ltc_1.value=H.state.rectAreaLTC1,zt.ltc_2.value=H.state.rectAreaLTC2,zt.pointLights.value=H.state.point,zt.pointLightShadows.value=H.state.pointShadow,zt.hemisphereLights.value=H.state.hemi,zt.sunShadowMatrix.value=H.state.sunShadowMatrix,zt.sunShadowCascade.value=H.state.sunShadowCascade,zt.directionalShadowMatrix.value=H.state.directionalShadowMatrix,zt.spotLightMatrix.value=H.state.spotLightMatrix,zt.spotLightMap.value=H.state.spotLightMap,zt.pointShadowMatrix.value=H.state.pointShadowMatrix),B.numLightProbeGrids=Im(M.state.lightProbeGridArray),B.currentProgram=ye,B.uniformsList=null,ye}function Ax(E,D,W,B,H){let gt=$t.get(E),Ut=gt.currentProgram.id+","+B+","+H,vt=gt.programVariants.get(Ut);return vt===void 0?(vt=po(E,D,W),gt.programVariants.set(Ut,vt)):(gt.currentProgram=vt,gt.uniformsList=null,gt.outputColorSpace=B,gt.toneMapping=H),vt}function Pm(E){if(E.uniformsList===null){let D=E.currentProgram.getUniforms();E.uniformsList=ao.seqWithValue(D.seq,E.uniforms)}return E.uniformsList}function Lm(E,D){let W=$t.get(E);W.outputColorSpace=D.outputColorSpace,W.batching=D.batching,W.batchingColor=D.batchingColor,W.instancing=D.instancing,W.instancingColor=D.instancingColor,W.instancingMorph=D.instancingMorph,W.skinning=D.skinning,W.morphTargets=D.morphTargets,W.morphNormals=D.morphNormals,W.morphColors=D.morphColors,W.morphTargetsCount=D.morphTargetsCount,W.numClippingPlanes=D.numClippingPlanes,W.numIntersection=D.numClipIntersection,W.vertexAlphas=D.vertexAlphas,W.vertexTangents=D.vertexTangents,W.toneMapping=D.toneMapping}function Rx(E,D,W,B,H){D.isScene!==!0&&(D=de),ie.resetTextureUnits();let gt=D.fog,Ut=B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial?D.environment:null,vt=Q===null?A.outputColorSpace:Q.isXRRenderTarget===!0?Q.texture.colorSpace:ge.workingColorSpace,At=B.isMeshStandardMaterial||B.isMeshLambertMaterial&&!B.envMap||B.isMeshPhongMaterial&&!B.envMap,Xt=R.get(B.envMap||Ut,At),ee=B.vertexColors===!0&&!!W.attributes.color&&W.attributes.color.itemSize===4,ye=!!W.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),zt=!!W.morphAttributes.position,me=!!W.morphAttributes.normal,Je=!!W.morphAttributes.color,Ge=Qi;B.toneMapped&&(Q===null||Q.isXRRenderTarget===!0)&&(Ge=A.toneMapping);let ke=W.morphAttributes.position||W.morphAttributes.normal||W.morphAttributes.color,Ti=ke!==void 0?ke.length:0,Ft=$t.get(B),Di=M.state.lights;if(ot===!0&&(It===!0||E!==tt)){let Ve=E===tt&&B.id===V;K.setState(B,E,Ve)}let Ie=!1,Js=!1;B.version===Ft.__version?Ft.needsLights&&Ft.lightsStateVersion!==Di.state.version||H.isBatchedMesh&&Ft.batching===!1||!H.isBatchedMesh&&Ft.batching===!0||H.isBatchedMesh&&Ft.batchingColor===!0&&H._colorsTexture===null||H.isBatchedMesh&&Ft.batchingColor===!1&&H._colorsTexture!==null||H.isInstancedMesh&&Ft.instancing===!1||!H.isInstancedMesh&&Ft.instancing===!0||H.isSkinnedMesh&&Ft.skinning===!1||!H.isSkinnedMesh&&Ft.skinning===!0||H.isInstancedMesh&&Ft.instancingColor===!0&&H.instanceColor===null||H.isInstancedMesh&&Ft.instancingColor===!1&&H.instanceColor!==null||H.isInstancedMesh&&Ft.instancingMorph===!0&&H.morphTexture===null||H.isInstancedMesh&&Ft.instancingMorph===!1&&H.morphTexture!==null||Ft.envMap!==Xt||B.fog===!0&&Ft.fog!==gt||Ft.numClippingPlanes!==void 0&&(Ft.numClippingPlanes!==K.numPlanes||Ft.numIntersection!==K.numIntersection)||Ft.vertexAlphas!==ee||Ft.vertexTangents!==ye||Ft.morphTargets!==zt||Ft.morphNormals!==me||Ft.morphColors!==Je||Ft.morphTargetsCount!==Ti||Ft.numLightProbeGrids!==Im(M.state.lightProbeGridArray)?Ie=!0:(Ft.outputColorSpace!==vt||Ft.toneMapping!==Ge)&&(Js=!0):(Ie=!0,Ft.__version=B.version);let Ei=Ft.currentProgram;(Ie===!0||Js===!0)&&(Ei=Js===!0?Ax(B,D,H,vt,Ge):po(B,D,H),N&&B.isNodeMaterial&&N.onUpdateProgram(B,Ei,Ft));let Zc=!1,Ts=!1,js=!1,Ee=Ei.getUniforms(),vi=Ft.uniforms;if(ct.useProgram(Ei.program)&&(Zc=!0,Ts=!0,js=!0),B.id!==V&&(V=B.id,Ts=!0),Zc||tt!==E){ct.buffers.depth.getReversed()&&E.reversedDepth!==!0&&(E._reversedDepth=!0,E.updateProjectionMatrix()),Ee.setValue(F,"projectionMatrix",E.projectionMatrix),Ee.setValue(F,"viewMatrix",E.matrixWorldInverse);let fi=Ee.map.cameraPosition;fi!==void 0&&fi.setValue(F,oe.setFromMatrixPosition(E.matrixWorld)),Be.logarithmicDepthBuffer&&Ee.setValue(F,"logDepthBufFC",2/(Math.log(E.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&Ee.setValue(F,"isOrthographic",E.isOrthographicCamera===!0),tt!==E&&(tt=E,Ts=!0,js=!0)}if(Ft.needsLights&&(Di.state.sunShadowMap.length>0&&Ee.setValue(F,"sunShadowMap",Di.state.sunShadowMap,ie),Di.state.directionalShadowMap.length>0&&Ee.setValue(F,"directionalShadowMap",Di.state.directionalShadowMap,ie),Di.state.spotShadowMap.length>0&&Ee.setValue(F,"spotShadowMap",Di.state.spotShadowMap,ie),Di.state.pointShadowMap.length>0&&Ee.setValue(F,"pointShadowMap",Di.state.pointShadowMap,ie)),H.isSkinnedMesh){Ee.setOptional(F,H,"bindMatrix"),Ee.setOptional(F,H,"bindMatrixInverse");let Ve=H.skeleton;Ve&&(Ve.boneTexture===null&&Ve.computeBoneTexture(),Ee.setValue(F,"boneTexture",Ve.boneTexture,ie))}H.isBatchedMesh&&(Ee.setOptional(F,H,"batchingTexture"),Ee.setValue(F,"batchingTexture",H._matricesTexture,ie),Ee.setOptional(F,H,"batchingIdTexture"),Ee.setValue(F,"batchingIdTexture",H._indirectTexture,ie),Ee.setOptional(F,H,"batchingColorTexture"),H._colorsTexture!==null&&Ee.setValue(F,"batchingColorTexture",H._colorsTexture,ie));let _n=W.morphAttributes;if((_n.position!==void 0||_n.normal!==void 0||_n.color!==void 0)&&L.update(H,W,Ei),(Ts||Ft.receiveShadow!==H.receiveShadow)&&(Ft.receiveShadow=H.receiveShadow,Ee.setValue(F,"receiveShadow",H.receiveShadow)),(B.isMeshStandardMaterial||B.isMeshLambertMaterial||B.isMeshPhongMaterial)&&B.envMap===null&&D.environment!==null&&(vi.envMapIntensity.value=D.environmentIntensity),vi.dfgLUT!==void 0&&(vi.dfgLUT.value=gw()),Ts){if(Ee.setValue(F,"toneMappingExposure",A.toneMappingExposure),Ft.needsLights&&Cx(vi,js),gt&&B.fog===!0&&ht.refreshFogUniforms(vi,gt),ht.refreshMaterialUniforms(vi,B,xt,kt,M.state.transmissionRenderTarget[E.id]),Ft.needsLights&&Ft.numLightProbeGrids>0){let Ve=y,fi=0;for(let Bn of M.state.lightProbeGridArray)Bn.texture!==null&&(Ve.textures[fi]=Bn.texture,Ve.min[fi]=Bn.boundingBox.min,Ve.max[fi]=Bn.boundingBox.max,Ve.resolution[fi]=Bn.resolution,Ve.intensity[fi]=Bn.intensity,fi++);for(let Bn in Ve)Ve[Bn].length=fi;vi.probesSH.value=Ve.textures,vi.probesMin.value=Ve.min,vi.probesMax.value=Ve.max,vi.probesResolution.value=Ve.resolution,vi.probesIntensity.value=Ve.intensity}ao.upload(F,Pm(Ft),vi,ie)}if(B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(ao.upload(F,Pm(Ft),vi,ie),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&Ee.setValue(F,"center",H.center),Ee.setValue(F,"modelViewMatrix",H.modelViewMatrix),Ee.setValue(F,"normalMatrix",H.normalMatrix),Ee.setValue(F,"modelMatrix",H.matrixWorld),B.uniformsGroups!==void 0){let Ve=B.uniformsGroups;for(let fi=0,Bn=Ve.length;fi<Bn;fi++){let Nm=Ve[fi];Mt.update(Nm,Ei),Mt.bind(Nm,Ei)}}return Ei}function Cx(E,D){E.ambientLightColor.needsUpdate=D,E.sunLights.needsUpdate=D,E.sunLightShadows.needsUpdate=D,E.directionalLights.needsUpdate=D,E.directionalLightShadows.needsUpdate=D,E.pointLights.needsUpdate=D,E.pointLightShadows.needsUpdate=D,E.spotLights.needsUpdate=D,E.spotLightShadows.needsUpdate=D,E.rectAreaLights.needsUpdate=D,E.hemisphereLights.needsUpdate=D}function Ix(E){return E.isMeshLambertMaterial||E.isMeshToonMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isShadowMaterial||E.isShaderMaterial&&E.lights===!0}this.getActiveCubeFace=function(){return q},this.getActiveMipmapLevel=function(){return k},this.getRenderTarget=function(){return Q},this.setRenderTargetTextures=function(E,D,W){let B=$t.get(E);B.__autoAllocateDepthBuffer=E.resolveDepthBuffer===!1,B.__autoAllocateDepthBuffer===!1&&(B.__useRenderToTexture=!1),$t.get(E.texture).__webglTexture=D,$t.get(E.depthTexture).__webglTexture=B.__autoAllocateDepthBuffer?void 0:W,B.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(E,D){let W=$t.get(E);W.__webglFramebuffer=D,W.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(E,D=0,W=0){Q=E,q=D,k=W;let B=null,H=!1,gt=!1;if(E){let vt=$t.get(E);if(vt.__useDefaultFramebuffer!==void 0){ct.bindFramebuffer(F.FRAMEBUFFER,vt.__webglFramebuffer),ut.copy(E.viewport),Et.copy(E.scissor),Kt=E.scissorTest,ct.viewport(ut),ct.scissor(Et),ct.setScissorTest(Kt),V=-1;return}else if(vt.__webglFramebuffer===void 0)ie.setupRenderTarget(E);else if(vt.__hasExternalTextures)ie.rebindTextures(E,$t.get(E.texture).__webglTexture,$t.get(E.depthTexture).__webglTexture);else if(E.depthBuffer){let ee=E.depthTexture;if(vt.__boundDepthTexture!==ee){if(ee!==null&&$t.has(ee)&&(E.width!==ee.image.width||E.height!==ee.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");ie.setupDepthRenderbuffer(E)}}let At=E.texture;(At.isData3DTexture||At.isDataArrayTexture||At.isCompressedArrayTexture)&&(gt=!0);let Xt=$t.get(E).__webglFramebuffer;E.isWebGLCubeRenderTarget?(Array.isArray(Xt[D])?B=Xt[D][W]:B=Xt[D],H=!0):E.samples>0&&ie.useMultisampledRTT(E)===!1?B=$t.get(E).__webglMultisampledFramebuffer:Array.isArray(Xt)?B=Xt[W]:B=Xt,ut.copy(E.viewport),Et.copy(E.scissor),Kt=E.scissorTest}else ut.copy(qt).multiplyScalar(xt).round(),Et.copy(le).multiplyScalar(xt).round(),Kt=xe;if(W!==0&&(B=U),ct.bindFramebuffer(F.FRAMEBUFFER,B)&&ct.drawBuffers(E,B),ct.viewport(ut),ct.scissor(Et),ct.setScissorTest(Kt),H){let vt=$t.get(E.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_CUBE_MAP_POSITIVE_X+D,vt.__webglTexture,W)}else if(gt){let vt=D;for(let At=0;At<E.textures.length;At++){let Xt=$t.get(E.textures[At]);F.framebufferTextureLayer(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0+At,Xt.__webglTexture,W,vt)}}else if(E!==null&&W!==0){let vt=$t.get(E.texture);F.framebufferTexture2D(F.FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,vt.__webglTexture,W)}V=-1};function Dm(E){let D=$t.get(E);return(D.__readFormat!==E.format||D.__readType!==E.type)&&(D.__readFormat=E.format,D.__readType=E.type,D.__formatReadable=Be.textureFormatReadable(E.format),D.__typeReadable=Be.textureTypeReadable(E.type)),D}this.readRenderTargetPixels=function(E,D,W,B,H,gt,Ut,vt=0){if(!(E&&E.isWebGLRenderTarget)){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let At=$t.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ut!==void 0&&(At=At[Ut]),Array.isArray(At)&&(At=At[0]),At){let Xt=ct.getBoundFramebuffer(F.READ_FRAMEBUFFER);ct.bindFramebuffer(F.READ_FRAMEBUFFER,At);try{let ee=E.textures[vt],ye=ee.format,zt=ee.type;E.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+vt);let me=Dm(ee);if(me.__formatReadable===!1){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(me.__typeReadable===!1){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=E.width-B&&W>=0&&W<=E.height-H&&F.readPixels(D,W,B,H,at.convert(ye),at.convert(zt),gt)}finally{ct.bindFramebuffer(F.READ_FRAMEBUFFER,Xt)}}},this.readRenderTargetPixelsAsync=async function(E,D,W,B,H,gt,Ut,vt=0){if(!(E&&E.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let At=$t.get(E).__webglFramebuffer;if(E.isWebGLCubeRenderTarget&&Ut!==void 0&&(At=At[Ut]),Array.isArray(At)&&(At=At[0]),At)if(D>=0&&D<=E.width-B&&W>=0&&W<=E.height-H){let Xt=ct.getBoundFramebuffer(F.READ_FRAMEBUFFER);ct.bindFramebuffer(F.READ_FRAMEBUFFER,At);let ee=E.textures[vt],ye=ee.format,zt=ee.type;E.textures.length>1&&F.readBuffer(F.COLOR_ATTACHMENT0+vt);let me=Dm(ee);if(me.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(me.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Je=F.createBuffer();F.bindBuffer(F.PIXEL_PACK_BUFFER,Je),F.bufferData(F.PIXEL_PACK_BUFFER,gt.byteLength,F.STREAM_READ),F.readPixels(D,W,B,H,at.convert(ye),at.convert(zt),0),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),ct.bindFramebuffer(F.READ_FRAMEBUFFER,Xt);let Ge=F.fenceSync(F.SYNC_GPU_COMMANDS_COMPLETE,0);return F.flush(),await jg(F,Ge,4),F.bindBuffer(F.PIXEL_PACK_BUFFER,Je),F.getBufferSubData(F.PIXEL_PACK_BUFFER,0,gt),F.bindBuffer(F.PIXEL_PACK_BUFFER,null),F.deleteBuffer(Je),F.deleteSync(Ge),gt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(E,D=null,W=0){let B=Math.pow(2,-W),H=Math.floor(E.image.width*B),gt=Math.floor(E.image.height*B),Ut=D!==null?D.x:0,vt=D!==null?D.y:0;ie.setTexture2D(E,0),ct.activeTexture(F.TEXTURE0),F.copyTexSubImage2D(F.TEXTURE_2D,W,0,0,Ut,vt,H,gt),ct.unbindTexture()},this.copyTextureToTexture=function(E,D,W=null,B=null,H=0,gt=0){let Ut,vt,At,Xt,ee,ye,zt,me,Je,Ge=E.isCompressedTexture?E.mipmaps[gt]:E.image;if(W!==null)Ut=W.max.x-W.min.x,vt=W.max.y-W.min.y,At=W.isBox3?W.max.z-W.min.z:1,Xt=W.min.x,ee=W.min.y,ye=W.isBox3?W.min.z:0;else{let Ee=Math.pow(2,-H);Ut=Math.floor(E.width*Ee),vt=Math.floor(E.height*Ee),E.isDataArrayTexture?At=Ge.depth:E.isData3DTexture?At=Math.floor(Ge.depth*Ee):At=1,Xt=0,ee=0,ye=0}B!==null?(zt=B.x,me=B.y,Je=B.z):(zt=0,me=0,Je=0);let ke=at.convert(D.format),Ti=at.convert(D.type),Ft;D.isData3DTexture?(ie.setTexture3D(D,0),Ft=F.TEXTURE_3D):D.isDataArrayTexture||D.isCompressedArrayTexture?(ie.setTexture2DArray(D,0),Ft=F.TEXTURE_2D_ARRAY):(ie.setTexture2D(D,0),Ft=F.TEXTURE_2D),ct.activeTexture(F.TEXTURE0),ct.pixelStorei(F.UNPACK_FLIP_Y_WEBGL,D.flipY),ct.pixelStorei(F.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),ct.pixelStorei(F.UNPACK_ALIGNMENT,D.unpackAlignment);let Di=ct.getParameter(F.UNPACK_ROW_LENGTH),Ie=ct.getParameter(F.UNPACK_IMAGE_HEIGHT),Js=ct.getParameter(F.UNPACK_SKIP_PIXELS),Ei=ct.getParameter(F.UNPACK_SKIP_ROWS),Zc=ct.getParameter(F.UNPACK_SKIP_IMAGES);ct.pixelStorei(F.UNPACK_ROW_LENGTH,Ge.width),ct.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Ge.height),ct.pixelStorei(F.UNPACK_SKIP_PIXELS,Xt),ct.pixelStorei(F.UNPACK_SKIP_ROWS,ee),ct.pixelStorei(F.UNPACK_SKIP_IMAGES,ye);let Ts=E.isDataArrayTexture||E.isData3DTexture,js=D.isDataArrayTexture||D.isData3DTexture;if(E.isDepthTexture){let Ee=$t.get(E),vi=$t.get(D),_n=$t.get(Ee.__renderTarget),Ve=$t.get(vi.__renderTarget);ct.bindFramebuffer(F.READ_FRAMEBUFFER,_n.__webglFramebuffer),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,Ve.__webglFramebuffer);for(let fi=0;fi<At;fi++)Ts&&(F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,$t.get(E).__webglTexture,H,ye+fi),F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,$t.get(D).__webglTexture,gt,Je+fi)),F.blitFramebuffer(Xt,ee,Xt+Ut,ee+vt,zt,me,zt+Ut,me+vt,F.DEPTH_BUFFER_BIT,F.NEAREST);ct.bindFramebuffer(F.READ_FRAMEBUFFER,null),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else if(H!==0||E.isRenderTargetTexture||$t.has(E)){let Ee=$t.get(E),vi=$t.get(D);ct.bindFramebuffer(F.READ_FRAMEBUFFER,O),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,G);for(let _n=0;_n<At;_n++)Ts?F.framebufferTextureLayer(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,Ee.__webglTexture,H,ye+_n):F.framebufferTexture2D(F.READ_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,Ee.__webglTexture,H),js?F.framebufferTextureLayer(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,vi.__webglTexture,gt,Je+_n):F.framebufferTexture2D(F.DRAW_FRAMEBUFFER,F.COLOR_ATTACHMENT0,F.TEXTURE_2D,vi.__webglTexture,gt),H!==0?F.blitFramebuffer(Xt,ee,Xt+Ut,ee+vt,zt,me,zt+Ut,me+vt,F.COLOR_BUFFER_BIT,F.NEAREST):js?F.copyTexSubImage3D(Ft,gt,zt,me,Je+_n,Xt,ee,Ut,vt):F.copyTexSubImage2D(Ft,gt,zt,me,Xt,ee,Ut,vt);ct.bindFramebuffer(F.READ_FRAMEBUFFER,null),ct.bindFramebuffer(F.DRAW_FRAMEBUFFER,null)}else js?E.isDataTexture||E.isData3DTexture?F.texSubImage3D(Ft,gt,zt,me,Je,Ut,vt,At,ke,Ti,Ge.data):D.isCompressedArrayTexture?F.compressedTexSubImage3D(Ft,gt,zt,me,Je,Ge.width,Ge.height,At,ke,Ge.data):F.texSubImage3D(Ft,gt,zt,me,Je,Ut,vt,At,ke,Ti,Ge):E.isDataTexture?F.texSubImage2D(F.TEXTURE_2D,gt,zt,me,Ut,vt,ke,Ti,Ge.data):E.isCompressedTexture?F.compressedTexSubImage2D(F.TEXTURE_2D,gt,zt,me,Ge.width,Ge.height,ke,Ge.data):F.texSubImage2D(F.TEXTURE_2D,gt,zt,me,Ut,vt,ke,Ti,Ge);ct.pixelStorei(F.UNPACK_ROW_LENGTH,Di),ct.pixelStorei(F.UNPACK_IMAGE_HEIGHT,Ie),ct.pixelStorei(F.UNPACK_SKIP_PIXELS,Js),ct.pixelStorei(F.UNPACK_SKIP_ROWS,Ei),ct.pixelStorei(F.UNPACK_SKIP_IMAGES,Zc),gt===0&&D.generateMipmaps===!0&&D.mipmapsAutoUpdate===!0&&F.generateMipmap(Ft),ct.unbindTexture()},this.initRenderTarget=function(E){$t.get(E).__webglFramebuffer===void 0&&ie.setupRenderTarget(E)},this.initTexture=function(E){E.isCubeTexture?ie.setTextureCube(E,0):E.isData3DTexture?ie.setTexture3D(E,0):E.isDataArrayTexture||E.isCompressedArrayTexture?ie.setTexture2DArray(E,0):ie.setTexture2D(E,0),ct.unbindTexture()},this.resetState=function(){q=0,k=0,Q=null,ct.reset(),yt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Hi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ge._getDrawingBufferColorSpace(t),e.unpackColorSpace=ge._getUnpackColorSpace()}};var mn=Uint8Array,ho=Uint16Array,vw=Int32Array,Wv=new mn([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),qv=new mn([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),xw=new mn([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Xv=function(r,t){for(var e=new ho(31),i=0;i<31;++i)e[i]=t+=1<<r[i-1];for(var n=new vw(e[30]),i=1;i<30;++i)for(var s=e[i];s<e[i+1];++s)n[s]=s-e[i]<<5|i;return{b:e,r:n}},Yv=Xv(Wv,2),Zv=Yv.b,_w=Yv.r;Zv[28]=258,_w[258]=28;var Kv=Xv(qv,0),yw=Kv.b,uT=Kv.r,tm=new ho(32768);for(De=0;De<32768;++De)gs=(De&43690)>>1|(De&21845)<<1,gs=(gs&52428)>>2|(gs&13107)<<2,gs=(gs&61680)>>4|(gs&3855)<<4,tm[De]=((gs&65280)>>8|(gs&255)<<8)>>1;var gs,De,zc=(function(r,t,e){for(var i=r.length,n=0,s=new ho(t);n<i;++n)r[n]&&++s[r[n]-1];var a=new ho(t);for(n=1;n<t;++n)a[n]=a[n-1]+s[n-1]<<1;var o;if(e){o=new ho(1<<t);var l=15-t;for(n=0;n<i;++n)if(r[n])for(var c=n<<4|r[n],h=t-r[n],u=a[r[n]-1]++<<h,f=u|(1<<h)-1;u<=f;++u)o[tm[u]>>l]=c}else for(o=new ho(i),n=0;n<i;++n)r[n]&&(o[n]=tm[a[r[n]-1]++]>>15-r[n]);return o}),Bc=new mn(288);for(De=0;De<144;++De)Bc[De]=8;var De;for(De=144;De<256;++De)Bc[De]=9;var De;for(De=256;De<280;++De)Bc[De]=7;var De;for(De=280;De<288;++De)Bc[De]=8;var De,$v=new mn(32);for(De=0;De<32;++De)$v[De]=5;var De;var Sw=zc(Bc,9,1);var Mw=zc($v,5,1),jp=function(r){for(var t=r[0],e=1;e<r.length;++e)r[e]>t&&(t=r[e]);return t},Fn=function(r,t,e){var i=t/8|0;return(r[i]|r[i+1]<<8)>>(t&7)&e},Qp=function(r,t){var e=t/8|0;return(r[e]|r[e+1]<<8|r[e+2]<<16)>>(t&7)},bw=function(r){return(r+7)/8|0},ww=function(r,t,e){return(t==null||t<0)&&(t=0),(e==null||e>r.length)&&(e=r.length),new mn(r.subarray(t,e))};var Tw=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],vs=function(r,t,e){var i=new Error(t||Tw[r]);if(i.code=r,Error.captureStackTrace&&Error.captureStackTrace(i,vs),!e)throw i;return i},Ew=function(r,t,e,i){var n=r.length,s=i?i.length:0,a=n*8,o=!e,l=t.i,c=o||l!=2,h=t.f||0,u=t.p||0,f=t.b||0,d=t.l,p=t.d,g=t.m,m=t.n;if(!n||h&&!d)return o?new mn(0):e.subarray(0,t.b||0);o&&(e=new mn(n*3));var v=function(qt){var le=e.length;if(qt>le){var xe=new mn(Math.max(le*2,qt));xe.set(e),e=xe}};do{if(!d){h=Fn(r,u,1);var _=Fn(r,u+1,3);if(u+=3,_)if(_==1)d=Sw,p=Mw,g=9,m=5;else if(_==2){var M=Fn(r,u,31)+257,x=Fn(r,u+10,15)+4,w=M+Fn(r,u+5,31)+1;u+=14;for(var P=new mn(w),A=new mn(19),C=0;C<x;++C)A[xw[C]]=Fn(r,u+C*3,7);u+=x*3;for(var N=jp(A),U=(1<<N)-1,O=zc(A,N,1),C=0;C<w;){var G=O[Fn(r,u,U)];u+=G&15;var S=G>>4;if(S<16)P[C++]=S;else{var q=0,k=0;for(S==16?(k=3+Fn(r,u,3),u+=2,q=P[C-1]):S==17?(k=3+Fn(r,u,7),u+=3):S==18&&(k=11+Fn(r,u,127),u+=7);k--;)P[C++]=q}}var Q=P.subarray(0,M),V=P.subarray(M);g=jp(Q),m=jp(V),d=zc(Q,g,1),p=zc(V,m,1)}else vs(1);else{var S=bw(u)+4,y=r[S-4]|r[S-3]<<8,b=S+y;if(b>n){l&&vs(0);break}c&&v(f+y),e.set(r.subarray(S,Math.min(b,S+e.length-f)),f),t.b=f+=y,t.p=u=b*8,t.f=h;continue}if(u>a){l&&vs(0);break}}c&&v(f+131072);for(var tt=(1<<g)-1,ut=(1<<m)-1,Et=u;;Et=u){var q=d[Qp(r,u)&tt],Kt=q>>4;if(u+=q&15,u>a){l&&vs(0);break}if(q||vs(2),Kt<256)e[f++]=Kt;else if(Kt==256){Et=u,d=null;break}else{var Y=Kt-254;if(Kt>264){var C=Kt-257,ft=Wv[C];Y=Fn(r,u,(1<<ft)-1)+Zv[C],u+=ft}var Rt=p[Qp(r,u)&ut],kt=Rt>>4;Rt||vs(3),u+=Rt&15;var V=yw[kt];if(kt>3){var ft=qv[kt];V+=Qp(r,u)&(1<<ft)-1,u+=ft}if(u>a){l&&vs(0);break}c&&v(f+131072);var xt=f+Y;if(f<V){var Gt=s-V,ze=Math.min(V,xt);for(Gt+f<0&&vs(3);f<ze;++f)e[f]=i[Gt+f]}for(;f<xt;++f)e[f]=e[f-V]}}t.l=d,t.p=Et,t.b=f,t.f=h,d&&(h=1,t.m=g,t.d=p,t.n=m)}while(!h&&(c||f<e.length));return f!=e.length&&o?ww(e,0,f):e.subarray(0,f)};var Aw=new mn(0);function Jv(r,t){return Ew(r,{i:2},t&&t.out,t&&t.dictionary)}var Rw=typeof TextDecoder<"u"&&new TextDecoder,Cw=0;try{Rw.decode(Aw,{stream:!0}),Cw=1}catch{}var xs={},em={},On={left:1,on:[],done:!1};function Iw(r,t){let e=r.v,i=new Float32Array(e*3),n=new Int8Array(e*4),s=new Uint8Array(e*4),a=new Uint8Array(e*4),o=r.at;for(let v=0;v<3;v++){let _=r.lo[v],S=(r.hi[v]-_)/16383,y=0;for(let b=0;b<e;b++){let M=t[o+b]|t[o+e+b]<<8;y+=M>>>1^-(M&1),i[b*3+v]=_+y*S}o+=e*2}for(let[v,_]of[[n,3],[s,4],[a,4]])for(let S=0;S<_;S++){let y=0;for(let b=0;b<e;b++)v[b*4+S]=y=y+t[o+b]&255;o+=e}let l=e<65536?new Uint16Array(r.i):new Uint32Array(r.i),c=r.i,h=e>65535,u=0;for(let v=0;v<c;v++){let _=t[o+v]|t[o+c+v]<<8|(h?t[o+c*2+v]<<16:0);l[v]=u-_,_||u++}let f=new ve(i,3),d=new ve(n,4,!0),p=new ve(s,4,!0),g=new ve(a,4,!0),m={};for(let[v,_,S]of r.g){let y=new Yt;y.setAttribute("position",f),y.setAttribute("normal",d),y.setAttribute("aCol",p),y.setAttribute("aMat",g),y.setIndex(new ve(l.subarray(_,_+S),1)),y.computeBoundingSphere(),y.computeBoundingBox(),m[v]=y}return m}var jv=r=>{let t=window.N12P,e=atob(t[r]),i=new Uint8Array(e.length);t[r]=null;for(let a=0;a<e.length;a++)i[a]=e.charCodeAt(a);let n=Jv(i),s=n[0]|n[1]<<8|n[2]<<16|n[3]<<24;return[JSON.parse(new TextDecoder().decode(n.subarray(4,4+s))),n.subarray(4+s)]},Qv=(r,t)=>{xs[r.n]=Iw(r,t)},tx=r=>{let t=r.replace(/_lo$/,"");if(!(t!==r&&!xs[t]&&!/^i_/.test(t)))for(let e of em[t]||[])e()};function ex(r){let[t,e]=jv(r);for(let i of t)Qv(i,e);for(let i of t)tx(i.n)}function im(r){On.left=r.length;let t=i=>setTimeout(i,24),e=i=>{if(i>=r.length){On.done=!0,On.on.forEach(o=>o());return}let n=r[i],s=o=>{if(window.N12P?.[n])return a();let l=document.createElement("script");l.src="data/"+n+".js",l.onload=()=>{l.remove(),a()},l.onerror=()=>{l.remove(),setTimeout(()=>s(o+1),Math.min(8e3,600*2**o))},document.head.appendChild(l)},a=()=>{let[o,l]=jv(n),c=0,h=()=>{if(c>=o.length)return On.left--,t(()=>e(i+1));let u=0;do Qv(o[c],l),tx(o[c].n),u+=o[c].v,c++;while(c<o.length&&u+o[c].v<26e3);t(h)};t(h)};s(0)};e(0)}var ii=r=>new lt(r),ix=(r,t=0)=>Array.from({length:r},()=>new ae(0,-99,0,t)),Qn=8,Fr=48,ys=6,Cf=[[.29,.96,.4,.12,.95],[-.8,.6,.66,.075,1.3],[.89,.45,1.05,.045,1.75],[-.2,-.98,1.75,.022,2.35]],_s={x0:-60,z0:-130,w:120,d:220},Or=8,Dt={uTime:{value:0},uLit:{value:1},uNight:{value:0},uGlow:{value:.3},uTwi:{value:new lt(.1,.15,.4)},uSunW:{value:new I(-.5,.75,.45).normalize()},uSkyT:{value:ii(4170992)},uSkyM:{value:ii(10476799)},uSkyH:{value:ii(16773327)},uSunG:{value:new I(.2,.2,-1).normalize()},uSunGC:{value:ii(16760944)},uFog:{value:.006},uScroll:{value:new J},uSea:{value:1},uBeam:{value:new ae(0,8,-108,0)},uBeamD:{value:new ae(0,1,.995,60)},uLamp:{value:ix(Qn)},uLampC:{value:Array.from({length:Qn},()=>new I)},uRing:{value:ix(ys)},uRingC:{value:Array.from({length:ys},()=>new I(1,.8,.5))},uSee:{value:Array.from({length:8},()=>new ae(0,0,1,0))},tC:{value:null},tN:{value:null},tShore:{value:null},uRain:{value:0},uStar:{value:0},uCalm:{value:new ae(0,0,4,0)}},Pw=Cf.map(([r,t,e,i,n])=>`h+=${i.toFixed(3)}*sin(dot(q,vec2(${(r*e).toFixed(4)},${(t*e).toFixed(4)}))+uTime*${n.toFixed(2)});`).join(""),Lw=Cf.map(([r,t,e,i,n])=>`g+=${(i*e).toFixed(4)}*vec2(${r.toFixed(2)},${t.toFixed(2)})*cos(dot(q,vec2(${(r*e).toFixed(4)},${(t*e).toFixed(4)}))+uTime*${n.toFixed(2)});`).join(""),kc=`
uniform vec4 uCalm; uniform float uTime,uLit,uNight,uGlow,uFog,uSea,uStar,uRain; uniform vec2 uScroll; uniform vec3 uTwi,uSunW,uSkyT,uSkyM,uSkyH,uSunG,uSunGC; uniform vec4 uBeam,uBeamD; uniform vec4 uLamp[${Qn}]; uniform vec3 uLampC[${Qn}]; uniform sampler2D tC,tN,tShore;
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(mix(uSkyH,uSkyM,smoothstep(0.,.13,y)),uSkyT,smoothstep(.05,.55,y));float s=max(dot(d,uSunG),0.);return c+uSunGC*(pow(s,7.)*.22+pow(s,70.)*.50);}
float shore(vec2 p){return texture2D(tShore,(p-vec2(${_s.x0.toFixed(1)},${_s.z0.toFixed(1)}))/vec2(${_s.w.toFixed(1)},${_s.d.toFixed(1)})).r;}
float calm(vec2 p){float R=uCalm.z;return uCalm.w*smoothstep(R*1.22+1.4,R*.86,length(p-uCalm.xy));}
float waveH(vec2 q){float h=0.;${Pw}return h*uSea;}
vec2 waveG(vec2 q){vec2 g=vec2(0.);${Lw}return g*uSea;}
// night takes the colour out of the world; wherever a lamp or the lighthouse beam reaches, the day comes back
float lightField(vec3 p,out vec3 pul){pul=vec3(0.);float l=uLit;
 for(int i=0;i<${Qn};i++){float r=uLamp[i].w;if(r<=0.)continue;float k=clamp(1.-length(p-uLamp[i].xyz)/r,0.,1.);k=k*k*(3.-2.*k);l+=(1.-l)*k*min(1.,dot(uLampC[i],vec3(.6)));pul+=uLampC[i]*k*k;}
 if(uBeam.w>0.){vec2 q=p.xz-uBeam.xz;float L=length(q)+.01,a=dot(q/L,uBeamD.xy);float k=smoothstep(uBeamD.z,1.,a)*exp(-L/uBeamD.w)*uBeam.w*smoothstep(9.,2.,p.y-uBeam.y*.0);l+=(1.-l)*min(k,.95);pul+=vec3(1.,.80,.50)*k*.75;}
 return l;}
vec3 grade(vec3 c,float lit){float l=dot(c,vec3(.2126,.7152,.0722));vec3 t=mix(vec3(l),c,.66)*uTwi*mix(vec3(.80,.92,1.34),vec3(1.40,1.10,1.02),smoothstep(.04,.60,l));return mix(t,c,lit);}
vec3 fogged(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);float f=1.-exp(-max(L-14.,0.)*uFog);return mix(c,skyCol(normalize(vec3(d.x,max(d.y*.4,0.)+L*.012,d.z))),f);}
`,nm=`
vec3 stars(vec3 d){float up=smoothstep(.015,.25,d.y); float mw=exp(-pow((d.x*.55+d.y*.35+d.z*.25-.10)*3.2,2.)); vec3 q3=vec3(0.);
  for(int k=0;k<2;k++){float sc=k==0?26.:52.; vec2 q=vec2(atan(d.x,-d.z)*(k==0?82.:163.)*.31830989,asin(clamp(d.y,-1.,1.))*sc*1.15),i=floor(q); float h=hash21(i+float(k)*31.); vec2 o=vec2(hash21(i+7.),hash21(i+13.))*.7+.15; float r=length(fract(q)-o); float th=k==0?.74:.80-.35*mw; float a=step(th,h)*(.5+.5*sin(uTime*(.8+h*2.)+h*50.)*.7+.15); vec3 sc3=mix(vec3(1.,.86,.72),vec3(.74,.86,1.),hash21(i+3.)); q3+=a*sc3*(smoothstep(k==0?.10:.075,.0,r)*(k==0?1.6:.8)+(k==0?exp(-r*r*60.)*.25:0.));}
  float n=(texture2D(tN,d.xy*.5+.1,1.).b+texture2D(tN,d.zy*.5+.4,1.).b)*.35+texture2D(tN,d.xz*1.1,1.).b*.3; return q3*up*uStar+mw*up*uStar*vec3(.20,.16,.42)*(.25+n*n*1.5)*.55;}
`;function Dw(r,{pars:t="",vpars:e="",vert:i="",frag:n={},uni:s={},key:a}){return r.onBeforeCompile=o=>{Object.assign(o.uniforms,Dt,s),o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
`+e).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
`+i);let l=o.fragmentShader.replace("#include <common>",`#include <common>
`+kc+t);for(let c in n)l=l.replace(c,n[c]);o.fragmentShader=l,s.__v&&(o.vertexShader=s.__v.value(o.vertexShader))},r.customProgramCacheKey=()=>a,r}var Nw="attribute vec4 aCol,aMat; varying vec4 vC,vMt; varying vec3 vWp,vLp;",Uw="vLp=position; vC=aCol; vMt=aMat; vMt.z=floor(aMat.z*255./32.+.5); vWp=worldPosition.xyz;",Fw="uniform float uCloth,uTime; uniform vec3 uClothA;",Ow=`#include <begin_vertex>
 {float w=uCloth*(.35*sin(position.z*uClothA.x+position.y*uClothA.y-uTime*uClothA.z)+.2*sin(position.z*uClothA.x*2.1-uTime*uClothA.z*1.7+position.y*2.)); transformed.x+=w*min(1.,length(position.yz)*.8);}`;function If({glass:r=!1,cloth:t=null,double:e=!1,tint:i=!1}={}){let n=new Xn({roughness:.5,metalness:0,side:e?pi:Dn,transparent:r,depthWrite:!r}),s={uEmis:{value:new lt(0,0,0)},uTintC:{value:new lt(1,1,1)},uTintK:{value:0},uSelf:{value:0},uGl:{value:1},uAlpha:{value:1},uFogK:{value:1},uHaze:{value:0},uSub:{value:0}};return n.u=s,t&&(s.uCloth={value:t[0]},s.uClothA={value:new I(t[1],t[2],t[3])},s.__v={value:a=>a.replace("#include <begin_vertex>",Ow)}),Dw(n,{key:"toy"+(r?"g":"")+(t?"c":"")+(i?"t":""),uni:s,vpars:Nw+(t?Fw:"")+(i?"attribute vec3 aTint; varying vec3 vTint;":""),vert:Uw+(i?"vTint=aTint;":""),pars:`varying vec4 vC,vMt; varying vec3 vWp,vLp; uniform vec3 uEmis,uTintC; uniform float uSub,uHaze,uTintK,uSelf,uAlpha,uGl,uFogK; ${i?"varying vec3 vTint;":""}`,frag:{"#include <color_fragment>":`vec3 alb=pow(vC.rgb,vec3(2.2)); alb=mix(alb,uTintC,uTintK); ${i?"alb*=vTint;":""} float kind=vMt.z; if(kind>3.5&&kind<4.5){float y=vLp.y,w=fwidth(y)*.8+.002; vec3 red=mix(vec3(1.,.105,.085),vec3(.80,.05,.05),smoothstep(.1,-.5,y)); vec3 cr=mix(alb,vec3(1.,.86,.66),0.); float ln=0.; for(int i=0;i<4;i++){ln=max(ln,1.-smoothstep(.011,.011+w,abs(y-(-.24+.12*float(i)))));} red=mix(red,vec3(1.,.88,.76),ln); alb=mix(red,vec3(1.,.96,.90),smoothstep(.150-w,.150+w,y)); float pl=abs(fract((y+.02)/.13)-.5); alb=mix(alb,mix(vec3(1.,.86,.66),vec3(.72,.56,.38),smoothstep(.455,.49,pl)*.75),smoothstep(.215-w,.215+w,y));} diffuseColor.rgb=alb;`,"#include <roughnessmap_fragment>":"float roughnessFactor=mix(vMt.y,.55,uTintK);","#include <metalnessmap_fragment>":"float metalnessFactor=vMt.x*(1.-uTintK);","#include <aomap_fragment>":`float ao=vC.a; reflectedLight.indirectDiffuse*=ao*mix(vec3(1.),alb*.6+.5,1.-ao); reflectedLight.indirectSpecular*=mix(ao,1.,.25); reflectedLight.directDiffuse*=mix(ao,1.,.55);
 vec3 Vw=transformDirectionByInverseViewMatrix(geometryViewDir,viewMatrix), Nw=transformDirectionByInverseViewMatrix(geometryNormal,viewMatrix); float nv=saturate(dot(Vw,Nw));`,"#include <opaque_fragment>":`
 if(vMt.x>.5&&uTintK<.5){vec3 W=vec3(.3,.59,.11); outgoingLight=mix(outgoingLight,alb*dot(outgoingLight,W)/max(dot(alb,W),.05),.72);}
 if(kind>.5&&kind<1.5){float ph=nv*2.1+dot(Nw,vec3(.35,.5,.2))*1.6; vec3 ir=.5+.5*cos(6.2831*(ph*.42+vec3(.02,.36,.68))); outgoingLight*=mix(vec3(1.),ir*1.25+.28,.34); outgoingLight+=ir*pow(1.-nv,2.)*.22;}
 if(kind>1.5&&kind<2.5){vec3 R=refract(-Vw,Nw,.60); vec3 B=reflect(R,normalize(Nw.yzx*vec3(1.,.6,1.)+vec3(.15,-.7,.1))),B2=reflect(B,normalize(Nw.zxy+vec3(-.3,.2,.4)));
  float q1=.5+.5*sin(dot(B,vec3(5.2,6.4,3.1))+1.),q2=.5+.5*sin(dot(B2,vec3(-4.1,5.7,6.3))+uTime*.25),q3=.5+.5*sin(dot(R,vec3(9.,-7.,8.))); float br=q1*.55+q2*.45; vec3 deep=alb*alb*.55+alb*.10; vec3 lit=alb*1.35+.05; vec3 bodyC=mix(deep,lit,br*br*1.15); bodyC+=pow(q3*q2,7.)*vec3(1.,.96,.98)*1.3; bodyC+=pow(q1*q3,5.)*(alb.gbr*.35+alb*.3);
  vec3 fr=textureLod(envMap,reflect(-Vw,Nw),0.).rgb*(.05+.95*pow(1.-nv,4.)); float tw=pow(saturate(dot(reflect(-Vw,Nw),uSunW)),50.)*2.; outgoingLight=bodyC+min(fr,vec3(2.))*.8+tw;}
 vec3 pul; float lt=lightField(vWp,pul); lt=max(lt,uSelf); vec3 day=outgoingLight; outgoingLight=grade(outgoingLight,lt);
 outgoingLight+=pul*(alb*.34+.05)*(.55+.45*Nw.y)*uNight; outgoingLight+=uSkyM*pow(1.-nv,3.)*(.10+.55*uNight)*(alb*.5+.5)*ao; outgoingLight+=uEmis*(.05+.40*alb+1.0*pow(1.-nv,2.6))+alb*vMt.w*2.*uGlow*uGl;
 if(uSub>0.&&vWp.y<.02){float dw=(.02-vWp.y)*(1.+.6/max(.25,abs(Vw.y))); float ca=texture2D(tC,vWp.xz*.33+uTime*vec2(.03,.02)).g; vec3 wc=grade(vec3(.03,.33,.55),lt); outgoingLight=mix(outgoingLight*mix(vec3(1.),vec3(.62,.95,1.05),smoothstep(0.,.3,dw)),wc,(1.-exp(-dw*.62))*uSub); outgoingLight+=smoothstep(.22,.0,ca)*.20*lt*vec3(.6,1.,.95)*exp(-dw*.8)*smoothstep(0.,.08,dw);}
 if(uSub<=0.&&vWp.y<-.7)outgoingLight=mix(outgoingLight,grade(vec3(.014,.21,.44),uLit),smoothstep(-.7,-1.4,vWp.y));
 outgoingLight=mix(outgoingLight,fogged(outgoingLight,vWp),uFogK); if(uHaze>0.)outgoingLight=mix(outgoingLight,skyCol(normalize(vWp-cameraPosition)),uHaze);
 ${r?"diffuseColor.a=saturate(.16+.8*pow(1.-nv,2.2)+dot(outgoingLight,vec3(.12)))*uAlpha;":""}
 #include <opaque_fragment>`}})}function nx(){return new Le({side:hi,depthWrite:!1,uniforms:Dt,vertexShader:"varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww;}",fragmentShader:kc+nm+`varying vec3 vD; void main(){vec3 d=normalize(vD);vec3 c=skyCol(d); if(d.y<0.){vec3 pl; gl_FragColor=vec4(mix(c,grade(vec3(.014,.21,.44),uLit),smoothstep(-.02,-.10,d.y)),1.); return;}
 // sun disc / moon
 float s=dot(d,uSunG); c+=mix(vec3(1.,.93,.75)*2.4,vec3(1.,.96,.82)*1.15,uNight)*smoothstep(.99885,.99915,s);
 if(uStar>0.)c+=stars(d);
 gl_FragColor=vec4(c,1.);}`})}function sx(r=512){let t=new Float32Array(r*r),e=new Float32Array(r*r);for(let c=0;c<r*r;c++)e[c]=Math.random();let i=(c,h)=>{let u=r/c|0,f=new Float32Array(u*u).map(()=>Math.random());for(let d=0;d<r;d++)for(let p=0;p<r;p++){let g=p/c,m=d/c,v=g|0,_=m|0,S=g-v,y=m-_;S=S*S*(3-2*S),y=y*y*(3-2*y);let b=(M,x)=>f[(v+M)%u+(_+x)%u*u];t[d*r+p]+=h*((b(0,0)*(1-S)+b(1,0)*S)*(1-y)+(b(0,1)*(1-S)+b(1,1)*S)*y)}};i(128,1.1),i(64,.9),i(32,.7),i(16,.5),i(8,.3);let n=1e9,s=-1e9;for(let c of t)n=Math.min(n,c),s=Math.max(s,c);let a=new Uint8Array(r*r*4),o=c=>(c+r)%r;for(let c=0;c<r;c++)for(let h=0;h<r;h++){let u=c*r+h,f=t[c*r+o(h+1)]-t[c*r+o(h-1)],d=t[o(c+1)*r+h]-t[o(c-1)*r+h];a[u*4]=128+Math.max(-1,Math.min(1,f*5))*127,a[u*4+1]=128+Math.max(-1,Math.min(1,d*5))*127,a[u*4+2]=(t[u]-n)/(s-n)*255,a[u*4+3]=e[u*7919%(r*r)]*255}let l=new li(a,r,r,xi);return l.wrapS=l.wrapT=ln,l.minFilter=tn,l.magFilter=Me,l.generateMipmaps=!0,l.anisotropy=4,l.needsUpdate=!0,l}function rx(r=256,t=9){let e=new Uint8Array(r*r*4),i=Array.from({length:t*t},()=>[Math.random(),Math.random()]);for(let s=0;s<r;s++)for(let a=0;a<r;a++){let o=a/r*t,l=s/r*t,c=o|0,h=l|0,u=9,f=9;for(let p=-1;p<2;p++)for(let g=-1;g<2;g++){let m=i[(c+g+t)%t+(h+p+t)%t*t],v=Math.hypot(c+g+m[0]-o,h+p+m[1]-l);v<u?(f=u,u=v):v<f&&(f=v)}let d=(s*r+a)*4;e[d]=Math.min(255,u*200),e[d+1]=Math.min(255,(f-u)*255),e[d+3]=255}let n=new li(e,r,r,xi);return n.wrapS=n.wrapT=ln,n.minFilter=tn,n.magFilter=Me,n.generateMipmaps=!0,n.anisotropy=4,n.needsUpdate=!0,n}var Ct=I,sm=ai,Hc={blending:Yl,blendSrc:Cr,blendDst:Cr,blendSrcAlpha:Zl,blendDstAlpha:Cr},zw=new un({colorWrite:!1,depthWrite:!1});function Pi(r,{cast:t=!0,refl:e=!0,...i}={}){let n=new Se,s=[],a={gl:null,self:null,e:null},o=/^i_/.test(r);n.mats=s;let l=h=>{let u=If({...i,glass:h==="glass"});return s.push(u),a.gl!==null&&(u.u.uGl.value=a.gl),a.self!==null&&(u.u.uSelf.value=a.self),a.e&&u.u.uEmis.value.copy(a.e),n.onMat&&n.onMat(u),u},c=()=>{let h=xs[r],u=xs[r+"_lo"];if(u&&!n.lo&&(o||h)){n.lo=1;let f=n.m0=l("o");for(let d in u){if(e){let p=n.loM=new fe(u[d],f);p.layers.set(1),p.receiveShadow=!0,n.add(p)}if(t){let p=new fe(u[d],zw);n.loS=p,p.castShadow=!0,p.layers.set(2),p.renderOrder=-5,n.add(p)}}}if(h&&!n.hi){n.hi=[];for(let f in h){let d=f!=="glass"&&n.m0?n.m0:l(f),p=new fe(h[f],d);f!=="glass"&&(n.m0=d),p.receiveShadow=!0,p.castShadow=t&&!n.lo&&f!=="glass",e&&!n.lo&&p.layers.enable(1),f==="glass"&&(p.renderOrder=5),n.add(p),n.hi.push(p)}}};return n.emis=(h,u)=>{(a.e||=new lt).copy(h).multiplyScalar(u);for(let f of s)f.u.uEmis.value.copy(a.e)},n.self=h=>{a.self=h;for(let u of s)u.u.uSelf.value=h},n.gl=h=>{a.gl=h;for(let u of s)u.u.uGl.value=h},c(),n.hi||(em[r]||=[]).push(c),n}var Oe=(r,t,e=0,i=0,n=0,s=0,a=1,o)=>{let l=Pi(t,o);return l.position.set(e,i,n),l.rotation.y=s,l.scale.setScalar(a),r.add(l),l};function Bw(r="float k=exp(-r*r*5.)*.9+exp(-r*r*40.)*1.2;"){return new Le({transparent:!0,depthWrite:!1,...Hc,uniforms:{uC:{value:new lt(1,1,1)},uK:{value:1},uTime:{value:0}},vertexShader:"varying vec2 u; void main(){u=position.xy*2.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); gl_Position=projectionMatrix*(c+vec4(position.xy*s,0.,0.));}",fragmentShader:`varying vec2 u; uniform vec3 uC; uniform float uK,uTime; void main(){float r=length(u); if(r>1.)discard; ${r} gl_FragColor=vec4(uC*k*uK*smoothstep(1.,.7,r),1.);}`})}var kw=new Cn(1,1);function nn(r,t){let e=new fe(kw,Bw(t));return e.scale.setScalar(r),e.renderOrder=9,e.frustumCulled=!1,e.layers.enable(1),e.u=e.material.uniforms,e}var{sin:rm,cos:Hw,pow:ax,min:_T,max:Gw,PI:yT,atan2:Vw,hypot:ox,sqrt:ST,abs:MT,exp:Ww}=Math,qw=(r,t=0,e=1)=>r<t?t:r>e?e:r,lx=(r,t,e)=>r+(t-r)*e,hx=[16730709,16751162,16765499,5232767,4184288,4886015,10906623,16740290],Li=[["bear",0,"mush","low",1.2],["lion",1,"volc","roar",1.2],["giraffe",2,"palm","hum",1.3],["frog",3,"mush","ribbit",.7],["penguin",4,"snow","honk",.8],["elephant",5,"volc","toot",1.6],["panda",6,"mush","low",1.1],["rabbit",7,"mead","squeak",.6],["monkey",0,"palm","chirp",.8],["cat",1,"mush","meow",.7],["pineapple",2,"palm","marimba",.7],["watermelon",3,"palm","marimba",1],["snowman",4,"snow","bell",1],["present",5,"snow","box",.8],["sheep",6,"mead","baa",.9],["pig",7,"mead","oink",.9],["drum",0,"volc","drum",1],["pumpkin",1,"mead","marimba",1],["trumpet",2,"volc","brass",.6],["cactus",3,"palm","marimba",.8],["teapot",4,"snow","bell",.8],["globe",5,"volc","box",.8],["balloons",6,"mead","bell",.3],["cake",7,"mead","box",.9]].map(([r,t,e,i,n],s)=>({n:r,h:t,home:e,v:i,w:n,i:s})),Pf=12;var am=.24,Gc=[[-.52,.2],[.52,.2],[-.5,-.55],[.5,-.55],[-.52,.95],[.52,.95],[-.44,-1.3],[.44,-1.3],[-.42,1.98,1.36],[.42,1.98,1.36],[-.3,-2.02,.3],[.3,-2.02,.3]],zr={z:-.17,top:5.05},cx=[[0,1.86,-4.15],[0,4.98,-.17],[0,1.95,3]];function ux(r){let t=r<.5?0:1,e=t?r*2-1:r*2,i=cx[t],n=cx[t+1],s=-.55*4*e*(1-e)*(t?1:.8);return[0,lx(i[1],n[1],e)+s,lx(i[2],n[2],e)]}var Xi=[{id:"home",x:0,z:62,R:10.5,ph:.4,ry:0,c:16767392},{id:"palm",x:-27,z:27,R:7.2,ph:1.3,ry:.55,c:16761403},{id:"snow",x:28,z:20,R:7.2,ph:2.6,ry:-.55,c:6283519},{id:"mead",x:-31,z:-16,R:7.6,ph:4,ry:.5,c:16744132},{id:"mush",x:0,z:-4,R:7.2,ph:5.2,ry:0,c:11107327},{id:"volc",x:32,z:-24,R:8,ph:.9,ry:-.5,c:16738890},{id:"light",x:0,z:-108,R:8.4,ph:3.3,ry:0,c:16773312}],ts=(r,t)=>r.R*(1+.1*rm(2*t+r.ph)+.07*rm(3*t+2.3*r.ph)),Br={len:3.4,w:1.5,y:.62},sn=r=>ts(r,0)+Br.len+.1+1.75,Xw=(r,t,e)=>{let i=qw((e-r)/(t-r));return i*i*(3-2*i)},Yw={home:[[-4.8,1,6.6,2.5],[5,.6,6.8,2.6],[.2,-2.4,7,3]],palm:[[-2.8,-3,3.6,1],[3,-2.6,3,.7]],snow:[[-.6,-3.4,4.8,2.7],[3.6,-1.6,2.8,1.1]],mead:[[-3,-2.8,4.2,1.5],[3.2,-2.4,3.8,.9]],mush:[[.4,-3.4,4.6,1.2]],volc:[[0,-2.9,5.2,4.4]],light:[[0,-2.2,5,1.9],[-4,.5,2.5,.7]]};function es(r,t,e){let i=ox(t,e),n=Vw(t,e),s=ts(r,n)-i;if(s<0)return Gw(-1.7,s*.42);let a=.62*(1-Ww(-s*1.15)),o=Xw(.3,2.2,s);for(let[l,c,h,u]of Yw[r.id]){let f=1-ox(t-l,e-c)/h;if(f>0){let d=f*f*(3-2*f);r.id==="volc"&&(d=ax(f,1.35),f>.8&&(d=ax(.8,1.35)-(f-.8)*1.5)),a+=u*d*o}}return a}var Ke=(r,t,e,i)=>{let n=Hw(r.ry),s=rm(r.ry);return[r.x+t*n+i*s,e,r.z-t*s+i*n]},Te=Object.fromEntries(Xi.map(r=>[r.id,r])),Lf={y:[1.02,1.9,2.78],z:[13.75,12.25,10.85],w:11.6,dx:1.36};var{sin:$,cos:Nt,abs:ui,min:se,max:Zt,sqrt:wT,pow:kr,exp:Fe,floor:Ne,atan2:qe,hypot:re,PI:jt,sign:TT,random:rn}=Math,Ae=jt*2,Re=(r,t=0,e=1)=>r<t?t:r>e?e:r,Pt=(r,t,e)=>r+(t-r)*e,We=(r,t,e)=>{let i=Re((e-r)/(t-r));return i*i*(3-2*i)},Vt=(r,t,e,i)=>r+(t-r)*(1-Fe(-e*i)),rt=(r=1,t)=>t===void 0?rn()*r:r+rn()*(t-r),uo=r=>r[Ne(rn()*r.length)];var be=ii,fx=[{T:be(4630258),M:be(10804479),H:be(16773336),g:be(16763e3),gd:[-.75,.2,-.62],s:be(16772304),sd:[-.55,.78,.42],si:2.5,hi:1,lit:1,n:0,tw:be(9081048),fog:.0052,star:0},{T:be(3119090),M:be(8835071),H:be(15399167),g:be(16773312),gd:[-.35,.85,-.4],s:be(16774370),sd:[-.35,.9,.38],si:2.65,hi:1.05,lit:1,n:0,tw:be(9081048),fog:.0046,star:0},{T:be(5214182),M:be(16768166),H:be(16760960),g:be(16754768),gd:[.62,.17,-.76],s:be(16764814),sd:[.62,.6,.5],si:2.6,hi:.92,lit:1,n:0,tw:be(10125504),fog:.0058,star:0},{T:be(4869556),M:be(13795270),H:be(16751216),g:be(16742992),gd:[.5,.07,-.86],s:be(16755082),sd:[.66,.46,.55],si:2.1,hi:.8,lit:.74,n:.28,tw:be(9072584),fog:.0066,star:.15},{T:be(461620),M:be(1844336),H:be(4868774),g:be(9413887),gd:[.4,.3,-.87],s:be(12374271),sd:[.42,.74,.52],si:2,hi:.85,lit:0,n:1,tw:be(4874180),fog:.006,star:1},{T:be(6260440),M:be(16168143),H:be(16767396),g:be(16760432),gd:[-.3,.13,-.95],s:be(16767412),sd:[-.5,.62,.6],si:2.4,hi:.95,lit:.95,n:.1,tw:be(10129624),fog:.0056,star:0}],Df=class{constructor(t){let e=this.scene=new hn;this.cam=new Xe(40,1.4,.3,400),this.cam.layers.enable(2),Dt.tN.value=sx(512),Dt.tC.value=rx();let i=this.sun=new Er(16777215,2.4);i.castShadow=!0,i.layers.enableAll();let n=i.shadow.camera;n.left=-13,n.right=13,n.top=11,n.bottom=-11,n.near=5,n.far=60,i.shadow.mapSize.set(2048,2048),i.shadow.bias=-8e-4,i.shadow.normalBias=.03,i.shadow.radius=3,e.add(i,i.target),this.focus=new Ct,this.shR=13;let s=new hn,a=new fe(new In(20,48,32),new Le({side:hi,vertexShader:"varying vec3 d; void main(){d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 d; void main(){vec3 n=normalize(d); vec3 c=mix(vec3(1.,.94,.88),vec3(.45,.72,1.),smoothstep(-.02,.7,n.y)); c=mix(vec3(.38,.62,.74),c,smoothstep(-.12,.04,n.y)); float w=smoothstep(.90,.95,dot(n,normalize(vec3(-.55,.8,.12)))); c+=w*vec3(9.,8.2,7.); float w2=smoothstep(.80,.86,dot(n,normalize(vec3(.8,.45,.5)))); c+=w2*vec3(1.8,1.6,2.); float b=smoothstep(.12,.0,abs(n.y-.30))*smoothstep(-.2,.6,n.z); c+=b*.9; gl_FragColor=vec4(c,1.);}"}));s.add(a);let o=new Ur(t);e.environment=o.fromScene(s,.02).texture,e.environmentIntensity=.6,o.dispose(),this.sky=new fe(new In(100,32,24),nx()),this.sky.renderOrder=-10,this.sky.frustumCulled=!1,e.add(this.sky),this.isl={};for(let h of Xi){let u=new Se;u.position.set(h.x,0,h.z),u.rotation.y=h.ry,e.add(u),u.m=Oe(u,"i_"+h.id),u.I=h,u.updateMatrixWorld(!0),this.isl[h.id]=u;let f=u.halo=nn(1,"float a=max(0.,1.-abs(u.x)*2.2); float b=smoothstep(-1.,-.6,u.y)*smoothstep(1.,-.8,u.y); k=a*a*b*.55+exp(-dot(u*vec2(1.6,3.2)+vec2(0.,1.9),u*vec2(1.6,3.2)+vec2(0.,1.9))*2.)*.8;".replace("k=a","float k=a"));f.position.set(h.x,9,h.z),f.scale.setScalar(30),f.visible=!1,f.u.uC.value.set(h.c),e.add(f)}let l=Te.light;this.lp=new Ct(...Ke(l,0,9.45,-1.6)),this.lens=nn(1),this.lens.position.copy(this.lp),this.lens.u.uC.value.set(1.3,1,.62),e.add(this.lens),this.star4=nn(1,"float k=exp(-abs(u.y)*26.)*exp(-abs(u.x)*3.2)+exp(-abs(u.x)*26.)*exp(-abs(u.y)*4.2)+exp(-r*r*22.)*.8;"),this.star4.position.copy(this.lp),this.star4.u.uC.value.set(1.4,1.1,.75),e.add(this.star4);let c=new Rn(6.5,.22,90,28,24,!0);c.translate(0,45,0),c.rotateX(jt/2),this.beamM=new Le({transparent:!0,depthWrite:!1,side:pi,...Hc,uniforms:{...Dt,uK:{value:0}},vertexShader:"varying vec3 w,n; varying float t; void main(){t=position.z/90.; vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; n=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*viewMatrix*p;}",fragmentShader:"varying vec3 w,n; varying float t; uniform float uK,uTime; uniform sampler2D tN; void main(){vec3 V=normalize(cameraPosition-w); float f=abs(dot(normalize(n),V)); f=pow(f,2.2); float d=texture2D(tN,vec2(t*2.-uTime*.02,w.y*.03+w.x*.01)).b; float k=f*exp(-t*3.6)*smoothstep(0.,.02,t)*(.55+.9*d)*uK*smoothstep(1.5,7.,distance(cameraPosition,w)); gl_FragColor=vec4(vec3(1.,.82,.52)*k*.60,1.);}"}),this.beams=new Se,this.beams.position.copy(this.lp),this.beams.rotation.order="YXZ";for(let h of[0,jt]){let u=new fe(c,this.beamM);u.rotation.y=h,u.frustumCulled=!1,u.renderOrder=7,u.layers.enable(1),this.beams.add(u)}e.add(this.beams),this.beamA=0,this.beamK=0;{let h=this.isl.mead,u=es(Te.mead,1.9,-2.6)-.1;this.blades=Oe(h,"blades",1.9,u+2.95,-1.52,0,1),this.bv=.7,this.puffs=[...Array(6)].map((f,d)=>{let p=Pi("cloud",{cast:!1,refl:!1});return this.isl.volc.add(p),p.i=d,p})}this.clouds=[...Array(11)].map((h,u)=>{let f=u/11*Ae+.3,d=95+u*37%45,p=Pi("cloud",{cast:!1,refl:!1});p.position.set(Nt(f)*d,11+u*5%11,-20+$(f)*d),p.scale.setScalar(7+u*7%6);{let g=m=>m.u.uFogK.value=.55;p.mats.forEach(g),p.onMat=g}return p.a=f,p.R=d,e.add(p),p}),this.gulls=[...Array(5)].map((h,u)=>{let f=new Se;Oe(f,"gull",0,0,0,0,1,{cast:!1});let d=Oe(f,"wing",.06,.04,0,0,1,{cast:!1}),p=Oe(f,"wing",-.06,.04,0,0,1,{cast:!1,double:!0});return p.scale.x=-1,f.w=[d,p],f.ph=u*1.7,f.scale.setScalar(.72),e.add(f),f}),this.gc=new Ct,this.gullN=5,this.lamps={},this.tod=0,this.setTod(0)}touch(t,e,i){let n=ii(Te[t].c),s=i.fx,a=ii(16777215);if(s.spark(e.x,e.y+.15,e.z,n,12,1.5,.18,1,.9),t==="mead")this.bv=Math.min(11,this.bv+4),s.spark(e.x,e.y+.3,e.z,ii(16765499),8,1.4,.16,1.4,1);else if(t==="volc"){this.pb=Math.min(1.4,this.pb+.7);let o=Ke(Te.volc,0,4.3,-2.9);s.spark(...o,ii(16747066),26,2.4,.24,1.5,1.7,1.2),s.spark(...o,ii(16767082),14,2,.2,1.4,1.8,1.2)}else if(t==="snow")for(let o=0;o<26;o++)s.sp.add(e.x+rt(-3,3),e.y+rt(1.5,4),e.z+rt(-2,2),rt(-.3,.3),-.5,rt(-.3,.3),1.1,1.25,1.4,rt(.12,.24),rt(1.4,2.8),.1,.3);else t==="palm"?s.spark(e.x,e.y+.5,e.z,ii(7331962),10,1.6,.18,1.2,1.1):t==="light"?this.lens.fl=1:s.spark(e.x,e.y+.4,e.z,a,8,1.2,.16,1.2,1)}lamp(t,e,i,n,s,a,o){let l=this.lamps[t]||={p:new Ct,r:0,c:new lt(1,1,1),k:0};return l.p.set(e,i,n),l.r=s,a&&l.c.set(a),l.k=o,l}setTod(t){this.tod=t;let e=(t%6+6)%6,i=Math.floor(e),n=fx[i],s=fx[(i+1)%6],a=e-i,o=Dt;o.uSkyT.value.lerpColors(n.T,s.T,a),o.uSkyM.value.lerpColors(n.M,s.M,a),o.uSkyH.value.lerpColors(n.H,s.H,a),o.uSunGC.value.lerpColors(n.g,s.g,a),o.uSunG.value.set(Pt(n.gd[0],s.gd[0],a),Pt(n.gd[1],s.gd[1],a),Pt(n.gd[2],s.gd[2],a)).normalize(),o.uSunW.value.set(Pt(n.sd[0],s.sd[0],a),Pt(n.sd[1],s.sd[1],a),Pt(n.sd[2],s.sd[2],a)).normalize(),this.sun.color.lerpColors(n.s,s.s,a),this.sun.intensity=Pt(n.si,s.si,a),this.scene.environmentIntensity=.62*Pt(n.hi,s.hi,a),o.uLit.value=Pt(n.lit,s.lit,a),o.uNight.value=Pt(n.n,s.n,a),o.uGlow.value=Pt(.22,1.5,o.uNight.value),o.uTwi.value.lerpColors(n.tw,s.tw,a),o.uFog.value=Pt(n.fog,s.fog,a),o.uStar.value=Pt(n.star,s.star,a)}update(t,e,i){let n=this.sun,s=Dt.uSunW.value,a=this.focus;n.target.position.copy(a),n.position.copy(a).addScaledVector(s,32);let o=n.shadow.camera;o.right!==this.shR&&(o.left=-this.shR,o.right=this.shR,o.top=this.shR*.85,o.bottom=-this.shR*.85,o.updateProjectionMatrix());for(let g of this.clouds)g.a+=t*.0022,g.position.x=Nt(g.a)*g.R,g.position.z=-20+$(g.a)*g.R;this.bv=Math.max(.7,this.bv*Fe(-t*.5)),this.blades.rotation.z-=this.bv*t,this.pb=(this.pb||0)*Fe(-t*1.2);for(let g of this.puffs){let m=(e*.11+g.i/6)%1;g.position.set(.5*$(m*5+g.i)+m*1.2,4.6+m*4.6,-2.9+.3*Nt(g.i*2)),g.scale.setScalar((1+.7*this.pb)*(.15+1.05*$(Math.min(1,m*1.25)*jt*.5)*(1-We(.72,1,m)))),g.rotation.y=g.i}this.gulls.forEach((g,m)=>{g.visible=m<this.gullN&&Dt.uNight.value<.8;let v=e*(.3+m*.03)+g.ph,_=6+m*1.6;g.position.set(this.gc.x+Nt(v)*_,6.6+m*.7+.5*$(e*.7+m),this.gc.z-6+$(v)*_*.7),g.rotation.set(0,-v-jt,.25);let S=$(e*7+m*2)*(.35+.35*$(e*.5+m));g.w[0].rotation.z=.12+S,g.w[1].rotation.z=-.12-S});for(let g in this.isl){let m=this.isl[g],v=m.m,_=re(i.position.x-m.position.x,i.position.z-m.position.z),S=_>40||!v.hi;if(v.lo){if(m.far!==S){if(m.far=S,v.hi)for(let y of v.hi)y.visible=!S;S?v.loM.layers.enable(0):v.loM.layers.disable(0)}v.loS.visible=re(a.x-m.position.x,a.z-m.position.z)<26,v.loM.visible=S||_<60,m.hz!==0&&(m.hz===void 0&&(m.hz=g==="home"?0:1),m.hz=Zt(0,m.hz-t/3.2),v.m0.u.uFogK.value=1,v.m0.u.uHaze.value=m.hz*m.hz*(3-2*m.hz))}}let l=0;for(let g in this.lamps){let m=this.lamps[g];m.k<=.003||l>=Qn||(Dt.uLamp.value[l].set(m.p.x,m.p.y,m.p.z,m.r),Dt.uLampC.value[l].set(m.c.r*m.k,m.c.g*m.k,m.c.b*m.k),l++)}for(;l<Qn;l++)Dt.uLamp.value[l].w=0;let c=this.beamK,h=this.beamA;this.beams.rotation.y=h,this.beams.rotation.x=.075,this.beamM.uniforms.uK.value=c,this.beams.visible=c>.01;let u=qe(i.position.x-this.lp.x,i.position.z-this.lp.z),f=Nt(h-u),d=Math.pow(Zt(0,f),60)+Math.pow(Zt(0,-f),60),p=i.position.distanceTo(this.lp);this.lens.scale.setScalar((2.6+p*.035)*(1+d*.7)),this.lens.u.uK.value=c*(.8+1.6*d),this.star4.scale.setScalar(5+p*.16),this.star4.u.uK.value=c*(.25+1.5*d),this.lens.visible=this.star4.visible=c>.01,Dt.uBeam.value.set(this.lp.x,this.lp.y,this.lp.z,c),Dt.uBeamD.value.set($(h),Nt(h),.984,95)}};var Vc=512,om=768,Ss=10,dx="varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}",Nf=class{constructor(t){this.r=t;let e={type:yi,depthBuffer:!1,wrapS:ln,wrapT:ln,minFilter:Me,magFilter:Me,generateMipmaps:!1},i=o=>new Ze(o,o,e);this.sim=[i(Vc),i(Vc)],this.pnt=[i(om),i(om)],this.qs=[],this.qp=[],this.acc=0;let n=()=>Array.from({length:Ss},()=>new ae(0,0,1,0)),s=()=>Array.from({length:Ss},()=>new ae);this.mS=new Le({depthTest:!1,depthWrite:!1,uniforms:{t:{value:null},s:{value:n()},n:{value:0}},vertexShader:dx,fragmentShader:`varying vec2 vUv; uniform sampler2D t; uniform vec4 s[${Ss}]; uniform int n; void main(){float e=1./${Vc}.; vec4 c=texture2D(t,vUv); float l=texture2D(t,vUv+vec2(e,0.)).r+texture2D(t,vUv-vec2(e,0.)).r+texture2D(t,vUv+vec2(0.,e)).r+texture2D(t,vUv-vec2(0.,e)).r; float h=c.r+(c.r-c.g)*.990+.20*(l-4.*c.r); h*=.9955; for(int i=0;i<${Ss};i++){if(i>=n)break; vec2 d=fract(vUv-s[i].xy+.5)-.5; h+=s[i].w*exp(-dot(d,d)/(s[i].z*s[i].z));} gl_FragColor=vec4(clamp(h,-.42,.42),c.r,0.,1.);}`}),this.mP=new Le({depthTest:!1,depthWrite:!1,uniforms:{t:{value:null},s:{value:n()},c:{value:s()},n:{value:0},dk:{value:new J(.99,.99)}},vertexShader:dx,fragmentShader:`varying vec2 vUv; uniform sampler2D t; uniform vec4 s[${Ss}],c[${Ss}]; uniform int n; uniform vec2 dk; void main(){float e=1.2/${om}.; vec4 a=texture2D(t,vUv); vec4 b=(texture2D(t,vUv+vec2(e,0.))+texture2D(t,vUv-vec2(e,0.))+texture2D(t,vUv+vec2(0.,e))+texture2D(t,vUv-vec2(0.,e)))*.25; a=mix(a,b,vec4(.10,.10,.10,.06)); a*=vec4(dk.xxx,dk.y); a=max(a-vec4(.0002,.0002,.0002,.0008),0.); for(int i=0;i<${Ss};i++){if(i>=n)break; vec2 d=fract(vUv-s[i].xy+.5)-.5; float r=length(d)/s[i].z; float k=s[i].w>0.?exp(-pow((r-1.)/s[i].w,2.)):exp(-r*r); a=max(a,c[i]*k);} gl_FragColor=min(a,vec4(3.,3.,3.,1.2));}`});let a=new Yt;a.setAttribute("position",new wt([-1,-1,0,3,-1,0,-1,3,0],3)),a.setAttribute("uv",new wt([0,0,2,0,0,2],2)),this.q=new fe(a),this.q.frustumCulled=!1,this.sc=new hn,this.sc.add(this.q),this.cm=new Ln;for(let o of[...this.sim,...this.pnt])t.setRenderTarget(o),t.setClearColor(0,0),t.clear();t.setRenderTarget(null),this.mkShore(),this.refl=new Ze(4,4,{type:yi,depthBuffer:!0,samples:0,minFilter:Me,magFilter:Me}),this.rc=new Xe,this.rc.layers.set(1),this.rm=new Jt,this.mesh=this.mkMesh()}mkShore(){let i=new Uint16Array(105600),n=Ka.toHalfFloat;for(let a=0;a<440;a++)for(let o=0;o<240;o++){let l=_s.x0+(o+.5)/240*_s.w,c=_s.z0+(a+.5)/440*_s.d;i[a*240+o]=n(Re(this.sd(l,c),-4,14))}let s=new li(i,240,440,Dr,yi);s.minFilter=s.magFilter=Me,s.needsUpdate=!0,Dt.tShore.value=s}sd(t,e){let i=14;for(let n of Xi){let s=t-n.x,a=e-n.z,o=Nt(n.ry),l=$(n.ry),c=s*o-a*l,h=s*l+a*o,u=re(c,h);u>n.R+18||(i=se(i,u-ts(n,qe(c,h))))}return i}height(t,e,i){let n=Dt.uScroll.value,s=t+n.x,a=e+n.y,o=0;for(let[l,c,h,u,f]of Cf)o+=u*$((s*l+a*c)*h+i*f);return o*Dt.uSea.value*(1-.95*this.calm(t,e))}calm(t,e){let i=Dt.uCalm.value,n=i.z,s=Re((n*1.22+1.4-re(t-i.x,e-i.y))/(n*.36+1.4));return i.w*s*s*(3-2*s)}ripple(t,e,i,n){this.qs.length<60&&this.qs.push([t+Dt.uScroll.value.x,e+Dt.uScroll.value.y,i,n])}paint(t,e,i,n,s,a,o=0,l=0){this.qp.length<80&&this.qp.push([t+Dt.uScroll.value.x,e+Dt.uScroll.value.y,i,l,n,s,a,o])}pass(t,e){this.q.material=t,this.r.setRenderTarget(e),this.r.render(this.sc,this.cm)}tick(t){if(this.dry){this.qs.length=0,this.qp.length=0;return}this.acc=se(this.acc+t*60,2.01);let e=s=>(s/Fr%1+1)%1,i=!0;for(;this.acc>=1;){this.acc-=1;let s=this.mS.uniforms,a=se(Ss,this.qs.length);for(let o=0;o<a;o++){let[l,c,h,u]=this.qs[o];s.s.value[o].set(e(l),e(c),h/Fr,u)}this.qs.splice(0,a),s.n.value=a,s.t.value=this.sim[0].texture,this.pass(this.mS,this.sim[1]),this.sim.reverse()}{let s=this.mP.uniforms,a=se(Ss,this.qp.length);for(let o=0;o<a;o++){let[l,c,h,u,f,d,p,g]=this.qp[o];s.s.value[o].set(e(l),e(c),h/Fr,u),s.c.value[o].set(f,d,p,g)}this.qp.splice(0,a),s.n.value=a,s.t.value=this.pnt[0].texture,s.dk.value.set(Fe(-t*.75),Fe(-t*.62)),this.pass(this.mP,this.pnt[1]),this.pnt.reverse()}let n=this.mesh.material.uniforms;n.tSim.value=this.sim[0].texture,n.tPnt.value=this.pnt[0].texture}size(t,e){this.refl.setSize(Zt(2,t>>1),Zt(2,e>>1))}mkMesh(){let i=[],n=[];for(let o=0;o<=150;o++){let l=o===0?0:.25*Math.pow(1.0485,o)+o*.065;for(let c=0;c<168;c++){let h=c/168*jt*2;i.push(l*$(h),0,l*Nt(h))}}for(let o=0;o<150;o++)for(let l=0;l<168;l++){let c=o*168+l,h=o*168+(l+1)%168;n.push(c,c+168,h,h,c+168,h+168)}let s=new Yt;s.setAttribute("position",new wt(i,3)),s.setIndex(n);let a=new fe(s,new Le({transparent:!0,side:pi,uniforms:{...Dt,tSim:{value:null},tPnt:{value:null},tRefl:{value:this.refl.texture},uRM:{value:this.rm},uShip:{value:new ae(0,0,1,0)},uTop:{value:0}},vertexShader:kc+`varying vec3 vP; uniform sampler2D tSim; void main(){vec2 p=(modelMatrix*vec4(position,1.)).xz,q=p+uScroll; float s=shore(p); float y=waveH(q)*(.35+.65*smoothstep(.0,5.,s))*(1.-.95*calm(p)); y+=texture2D(tSim,q/${Fr.toFixed(1)}).r*.8*smoothstep(24.,14.,length(position.xz)); vP=vec3(p.x,y,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,fragmentShader:kc+nm+`varying vec3 vP; uniform sampler2D tSim,tPnt,tRefl; uniform mat4 uRM; uniform vec4 uShip; uniform float uTop; uniform vec4 uSee[${Or}]; uniform vec4 uRing[${ys}]; uniform vec3 uRingC[${ys}];
float lace(vec2 p,float w){vec2 q=p+.10*vec2(sin(p.y*3.1+uTime*.5),cos(p.x*2.7-uTime*.4));float m=texture2D(tN,q*.05).b,a=texture2D(tC,q*.25).g,b=texture2D(tC,q.yx*.57+.31).g;w*=.35+1.1*m;return clamp((1.-smoothstep(w*.3,w,a))*(.55+.6*m)+.6*(1.-smoothstep(w*.2,w*.75,b)),0.,1.);}
void main(){vec2 p=vP.xz,q=p+uScroll; 
 {vec2 d=p-uShip.xy; float lx=d.x*uShip.z-d.y*uShip.w, lz=d.x*uShip.w+d.y*uShip.z; float t=(lz+3.25)/6.; if(t>.02&&t<.99){float B=t<.46?1.40*pow(t/.46,.56):1.40-.34*pow((t-.46)/.54,2.2), w=abs(lx)/(B*.95); if(w<1.){float S=.74+.66*pow(max(1.-t/.5,0.),2.)+.26*pow(max((t-.55)/.45,0.),2.),K=-.60+.98*pow(max(1.-t/.34,0.),2.4)+.34*pow(max((t-.62)/.38,0.),2.),sn=pow(w,1.39),h=1.-pow(max(1.-sn*sn,0.),.575); if(vP.y>K+(S-K)*h+uTop+.05)discard;}}}
 float s=shore(p); vec3 V=cameraPosition-vP; float dist=length(V); V/=dist; float near=smoothstep(26.,14.,length(p-uShip.xy));
 vec4 a=texture2D(tN,q*.055+vec2(uTime*.012,uTime*.019)),b=texture2D(tN,q*.123+vec2(-uTime*.021,uTime*.029)),c=texture2D(tN,q*.021-vec2(uTime*.003,-uTime*.006));
 float e=${(Fr/Vc).toFixed(5)}; vec2 su=q/${Fr.toFixed(1)}; float se=1./${Vc}.; float sh=texture2D(tSim,su).r; vec2 sg=vec2(texture2D(tSim,su+vec2(se,0.)).r-texture2D(tSim,su-vec2(se,0.)).r,texture2D(tSim,su+vec2(0.,se)).r-texture2D(tSim,su-vec2(0.,se)).r)/(2.*e)*near;
 float cm=calm(p),ru=1.-.96*cm; vec2 n=(waveG(q)*.9+((a.rg-.5)*.36+(b.rg-.5)*.30)*mix(1.,.45,smoothstep(20.,90.,dist)))*ru+sg*mix(.85,.55,cm); vec3 rl=vec3(0.); for(int i=0;i<${ys};i++){float rk=uRing[i].w; if(rk<=0.)continue; vec2 d=p-uRing[i].xy; float L=length(d)+.001,q1=(L-uRing[i].z)/(.17+.018*uRing[i].z),e1=exp(-q1*q1)*rk,q2=(L-uRing[i].z+.75)/(.2+.02*uRing[i].z),e2=exp(-q2*q2)*rk*.45; n-=d/L*(q1*e1+q2*e2)*.30; rl+=uRingC[i]*(e1+e2*.6);} vec3 N=normalize(vec3(-n.x,1.,-n.y));
 float dep=max(s,0.)*.42; float dd=dep/max(V.y,.30);
 vec3 shal=vec3(.30,.86,.76),mid=vec3(.045,.50,.66),dp=vec3(.012,.205,.44); vec3 body=mix(mix(shal,mid,smoothstep(.05,1.5,dd)),dp,smoothstep(1.2,7.,dd));
 float hgt=waveH(q)*ru; body*=.90+.55*hgt+.16*c.b+.5*sh; body+=vec3(.05,.30,.28)*smoothstep(.02,.25,hgt+.3*sh)*pow(max(dot(-V,uSunW)*.5+.5,0.),2.)*.6;
 float nv=max(dot(N,V),0.); float fr=.02+.98*pow(1.-nv,5.); vec3 R=reflect(-V,N); R.y=abs(R.y)+.015; R=normalize(R); vec3 sk=min(skyCol(R),vec3(1.25)); if(cm*uStar>.01)sk+=stars(R)*cm*1.1;
 vec4 rp=uRM*vec4(p.x,0.,p.y,1.); vec2 ruv=rp.xy/rp.w+n*vec2(.10,.20)*clamp(6./dist,.12,.7); vec4 rf=texture2D(tRefl,ruv); if(rp.w>0.) sk=sk*(1.-rf.a)+min(rf.rgb,vec3(1.1))*mix(vec3(1.),vec3(.66,.76,.90),rf.a); float frO=max(fr,rf.a*(.16+.14*uNight)*smoothstep(.95,.35,V.y)); frO=max(frO,cm*mix(rf.a*.34,.86,uNight)*smoothstep(1.,.45,V.y));
 vec3 pul; float lt=lightField(vec3(p.x,0.,p.y),pul); lt*=1.-.6*cm*uNight; vec3 col=grade(body,lt); col=mix(col,sk,clamp(frO,0.,.92));
 // sun / moon glitter
 float sg2=pow(max(dot(R,uSunG),0.),420.)*2.2+pow(max(dot(R,uSunG),0.),60.)*.10; col+=uSunGC*sg2*(1.2+1.2*uNight); col+=pow(max(dot(R,uSunW),0.),700.)*lt*(1.-uNight)*4.;
 // lamps draw shimmering roads on the water
 for(int i=0;i<${Qn};i++){float r=uLamp[i].w; if(r<=0.)continue; vec2 cl=uLamp[i].xz-cameraPosition.xz, cp=p-cameraPosition.xz; float L=length(cl); cl/=L; float al=dot(cp,cl), la=abs(cp.x*cl.y-cp.y*cl.x)+n.x*1.6; float w=.35+.05*max(L-al,0.)+r*.05; float k=exp(-la*la/(w*w))*smoothstep(1.,4.,al)*smoothstep(L+r*.3,L-r*.2,al)*exp(-max(L-al,0.)/(10.+uLamp[i].y*5.)); k*=.35+1.3*pow(a.b*.5+b.b*.5+n.y*1.3,2.)*2.; col+=uLampC[i]*k*mix(.85,.40,cm)*uNight;}
 col+=pul*(.05+.15*a.b)*uNight*(1.-.94*cm)+rl*mix(.10,.62,uNight);
 // paint: foam + light left by the ship, the dolphins and the child's finger
 vec4 pt=texture2D(tPnt,su+n*.004)*near; float shim=.55+.9*pow(texture2D(tN,q*.19+vec2(uTime*.05,-uTime*.07)).b,2.); 
 float sparkle=step(.985,hash21(floor(q*13.)))*smoothstep(.5,.1,length(fract(q*13.)-.5))*pow(.5+.5*sin(uTime*4.+hash21(floor(q*13.)+3.)*60.),4.); float gk=max(pt.r,max(pt.g,pt.b));
 col+=pt.rgb*(shim*(.30+.55*uNight)+sparkle*(2.+3.*uNight))+pt.rgb*pt.rgb*.15*uNight;
 float e1=texture2D(tC,q*.21+.03*n).g*.62+texture2D(tC,q.yx*.47+.31).g*.30+(a.b-.5)*.22; float brk=smoothstep(.30,.62,b.b*.6+a.b*.4); pt.a*=1.-.72*cm*uNight; float foam=smoothstep(.0,.17,pt.a*.66-e1)*smoothstep(.06,.34,pt.a)*mix(brk,1.,smoothstep(.25,.7,pt.a));
 // shoreline
 float br=.5+.5*sin(uTime*.7+q.x*.25+q.y*.2); float sn=.35*(a.b-.5)+.25*(b.b-.5); foam+=smoothstep(.22+.12*br,.05,s+sn*.6)*.95+smoothstep(1.7,.1,s+sn)*lace(q*1.1,.22)*.6*(.4+.6*br); float ln=s+sn-1.25-.35*br; foam+=smoothstep(.13,.0,abs(ln))*(.35+.5*a.b)*.75;
 // a little lace on the crests far from land
 foam+=smoothstep(.17,.30,hgt/max(uSea,.3)+.05*(c.b-.5))*lace(q*.8,mix(.09,.17,uNight))*(.35+.55*uNight)*smoothstep(3.,8.,s)*ru*(1.-smoothstep(25.,60.,dist)); foam=clamp(foam,0.,1.);
 vec3 fc=mix(uTwi*1.35+vec3(.05,.05,.09)+pul*.6*uNight,vec3(1.,.985,.97),lt); fc+=pt.rgb*.7; col=mix(col,fc*(.88+.16*b.b),foam*.95);
 float see=0.; for(int i=0;i<${Or};i++){if(uSee[i].w<=0.)continue; vec2 d=p-V.xz/max(V.y,.2)*.32-uSee[i].xy; see=max(see,uSee[i].w*exp(-dot(d,d)/(uSee[i].z*uSee[i].z)));} see*=smoothstep(4.0,6.5,s); float alpha=clamp(.12+smoothstep(.0,.95,dd)*.86*(1.-.86*see)+foam+min(fr*.9,.6),0.,1.); alpha*=smoothstep(-.12,.06,s);
 float L=dist; float f=1.-exp(-max(L-14.,0.)*uFog*1.15); col=mix(col,skyCol(normalize(vec3(-V.x,.012,-V.z))),f); gl_FragColor=vec4(col,alpha);}`}));return a.frustumCulled=!1,a.renderOrder=2,a}reflect(t,e){let i=this.rc,n=this.r,s=e.position;i.fov=e.fov,i.aspect=e.aspect,i.near=e.near,i.far=e.far;let a=e.matrixWorld.elements,o=px.set(-a[8],-a[9],-a[10]),l=Zw.set(a[4],a[5],a[6]);i.position.set(s.x,-s.y,s.z),i.up.set(-l.x,l.y,-l.z).multiplyScalar(1),i.up.set(l.x,-l.y,l.z).negate(),i.lookAt(s.x+o.x,-s.y-o.y,s.z+o.z),i.updateMatrixWorld(),i.projectionMatrix.copy(e.projectionMatrix),this.rm.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(i.projectionMatrix).multiply(i.matrixWorldInverse),Wc.set(px.set(0,1,0),.06).applyMatrix4(i.matrixWorldInverse),Ms.set(Wc.normal.x,Wc.normal.y,Wc.normal.z,Wc.constant);let c=i.projectionMatrix.elements;mx.set((Math.sign(Ms.x)+c[8])/c[0],(Math.sign(Ms.y)+c[9])/c[5],-1,(1+c[10])/c[14]),Ms.multiplyScalar(2/Ms.dot(mx)),c[2]=Ms.x,c[6]=Ms.y,c[10]=Ms.z+1,c[14]=Ms.w;let h=n.shadowMap.autoUpdate;n.shadowMap.autoUpdate=!1,n.setRenderTarget(this.refl),n.setClearColor(0,0),n.clear(),n.render(t,i),n.shadowMap.autoUpdate=h,n.setRenderTarget(null)}},px=new I,Zw=new I,Wc=new Si,Ms=new ae,mx=new ae;var Kw="varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}",Uf=class{constructor(t){this.r=t;let e=(s=!1,a=0)=>({type:yi,depthBuffer:s,samples:a,minFilter:Me,magFilter:Me,generateMipmaps:!1});this.rt=new Ze(4,4,e(!0,4)),this.lv=[...Array(5)].map(()=>new Ze(4,4,e())),this.up=[...Array(4)].map(()=>new Ze(4,4,e()));let i=(s,a)=>new Le({vertexShader:Kw,fragmentShader:s,uniforms:a,depthTest:!1,depthWrite:!1});this.down=i("varying vec2 vUv; uniform sampler2D t; uniform vec2 px; uniform float th; vec3 S(vec2 o){vec3 c=min(texture2D(t,vUv+o*px).rgb,vec3(12.)); if(th>0.){float l=max(c.r,max(c.g,c.b)); c*=clamp((l-th)/max(l,1e-4)*1.4,0.,1.);} return c;} void main(){vec3 a=S(vec2(-1.,-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.,1.)); vec3 b=S(vec2(-2.,0.))+S(vec2(2.,0.))+S(vec2(0.,2.))+S(vec2(0.,-2.)); gl_FragColor=vec4(a*.15+b*.06+S(vec2(0.))*.16,1.);}",{t:{value:null},px:{value:new J},th:{value:0}}),this.upM=i("varying vec2 vUv; uniform sampler2D t,t2; uniform vec2 px; uniform float k; void main(){vec3 s=texture2D(t,vUv).rgb*4.; s+=(texture2D(t,vUv+px*vec2(1.,0.)).rgb+texture2D(t,vUv-px*vec2(1.,0.)).rgb+texture2D(t,vUv+px*vec2(0.,1.)).rgb+texture2D(t,vUv-px*vec2(0.,1.)).rgb)*2.; s+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb; gl_FragColor=vec4(s/16.*k+texture2D(t2,vUv).rgb,1.);}",{t:{value:null},t2:{value:null},px:{value:new J},k:{value:.85}}),this.fin=i(`varying vec2 vUv; uniform sampler2D t,b; uniform float bs,flash,asp,time; uniform vec3 fc;
 vec3 neutral(vec3 c){const float S=.76,D=.12; float x=min(c.r,min(c.g,c.b)); float o=x<.08?x-6.25*x*x:.04; c-=o; float p=max(c.r,max(c.g,c.b)); if(p<S)return c; float d=1.-S; float n=1.-d*d/(p+d-S); c*=n/p; float g=1.-1./(D*(p-n)+1.); return mix(c,vec3(n),g);}
 void main(){vec3 c=texture2D(t,vUv).rgb+texture2D(b,vUv).rgb*bs; vec2 q=(vUv-.5)*vec2(asp/1.4,1.); c*=1.-.30*smoothstep(.35,.95,length(q)); c+=fc*flash; c*=1.06; c=neutral(c); float l=dot(c,vec3(.2126,.7152,.0722)); c=mix(vec3(l),c,1.10); c=pow(max(c,0.),vec3(1./2.2)); c=mix(c,c*c*(3.-2.*c),.16); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233))+time)*43758.5453)-.5)/255.; gl_FragColor=vec4(c,1.);}`,{t:{value:null},b:{value:null},bs:{value:.2},flash:{value:0},fc:{value:new lt(1,.9,.7)},asp:{value:1.4},time:{value:0}});let n=new Yt;n.setAttribute("position",new wt([-1,-1,0,3,-1,0,-1,3,0],3)),n.setAttribute("uv",new wt([0,0,2,0,0,2],2)),this.q=new fe(n),this.q.frustumCulled=!1,this.s=new hn,this.s.add(this.q),this.c=new Ln}size(t,e){this.rt.setSize(t,e);let i=t>>1,n=e>>1;this.lv.forEach((s,a)=>{s.setSize(Math.max(i,2),Math.max(n,2)),a<4&&this.up[a].setSize(Math.max(i,2),Math.max(n,2)),i>>=1,n>>=1}),this.fin.uniforms.asp.value=t/e}pass(t,e){this.q.material=t,this.r.setRenderTarget(e),this.r.render(this.s,this.c)}render(t,e){let i=this.r,n=this.down.uniforms,s=this.upM.uniforms;i.setRenderTarget(this.rt),i.render(t,e),i.shadowMap.autoUpdate=!1;let a=this.rt;this.lv.forEach((o,l)=>{n.t.value=a.texture,n.px.value.set(1/a.width,1/a.height),n.th.value=l?0:.92,this.pass(this.down,o),a=o});for(let o=3;o>=0;o--)s.t.value=a.texture,s.t2.value=this.lv[o].texture,s.px.value.set(1/a.width,1/a.height),this.pass(this.upM,this.up[o]),a=this.up[o];this.fin.uniforms.t.value=this.rt.texture,this.fin.uniforms.b.value=a.texture,this.pass(this.fin,null),i.shadowMap.autoUpdate=!0}};var Ff=class{constructor(t,e,i){this.n=t,this.i=0,this.p=new Float32Array(t*3),this.v=new Float32Array(t*3),this.c=new Float32Array(t*4),this.s=new Float32Array(t),this.L=new Float32Array(t),this.M=new Float32Array(t),this.S=new Float32Array(t),this.g=new Float32Array(t),this.k=new Float32Array(t),this.live=0,this.w=new Uint8Array(t);let n=new Yt;n.setAttribute("position",this.ap=new ve(this.p,3)),n.setAttribute("aC",this.ac=new ve(this.c,4)),n.setAttribute("aS",this.as=new ve(this.s,1)),this.m=new xr(n,new Le({transparent:!0,depthWrite:!1,blending:i?$a:ps,uniforms:{...Dt,uPx:{value:800}},vertexShader:"attribute vec4 aC; attribute float aS; varying vec4 c; uniform float uPx; void main(){c=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aS*uPx/max(-m.z,.1); if(aS<=0.)gl_Position=vec4(9.,9.,9.,1.);}",fragmentShader:e})),this.m.frustumCulled=!1,this.m.renderOrder=i?10:8}add(t,e,i,n,s,a,o,l,c,h,u,f=0,d=.5,p=0){let g=this.i=(this.i+1)%this.n,m=g*3;this.p[m]=t,this.p[m+1]=e,this.p[m+2]=i,this.v[m]=n,this.v[m+1]=s,this.v[m+2]=a,this.c[g*4]=o,this.c[g*4+1]=l,this.c[g*4+2]=c,this.S[g]=h,this.L[g]=this.M[g]=u,this.g[g]=f,this.k[g]=d,this.w[g]=p}tick(t,e){let{p:i,v:n,c:s,s:a,L:o,M:l,S:c,g:h,k:u,w:f}=this,d=0;for(let p=0;p<this.n;p++){if(o[p]<=0){a[p]=0;continue}d++,o[p]-=t;let g=p*3,m=Fe(-u[p]*t);n[g]*=m,n[g+1]=n[g+1]*m-h[p]*t,n[g+2]*=m,i[g]+=n[g]*t,i[g+1]+=n[g+1]*t,i[g+2]+=n[g+2]*t,f[p]&&i[g+1]<0&&(o[p]=0);let v=o[p]/l[p];s[p*4+3]=e?Math.min(1,v*2.2)*(.6+.4*$(o[p]*17+p)):Math.min(1,v*2.5)*.85,a[p]=c[p]*(e?Math.min(1,(1-v)*9+.2)*(.35+.65*v):1)}this.m.visible=d>0||this.live>0,this.live=d,this.m.visible&&(this.ap.needsUpdate=this.ac.needsUpdate=this.as.needsUpdate=!0)}},Of=class{constructor(t){this.sp=new Ff(2600,"varying vec4 c; void main(){vec2 u=gl_PointCoord*2.-1.; float r=length(u); if(r>1.)discard; float k=exp(-r*r*7.)*1.5+pow(max(0.,1.-abs(u.x)*9.*(.3+r)),2.)*(1.-r)*.8+pow(max(0.,1.-abs(u.y)*9.*(.3+r)),2.)*(1.-r)*.8; gl_FragColor=vec4(c.rgb*k*c.a,1.);}",!0),this.wt=new Ff(900,"varying vec4 c; uniform vec3 uTwi; uniform float uLit; void main(){vec2 u=gl_PointCoord*2.-1.; float r=dot(u,u); if(r>1.)discard; float rim=smoothstep(.2,1.,r); vec2 h=u-vec2(-.35,-.4); vec3 k=mix(vec3(.72,.93,1.),vec3(1.),rim)+exp(-dot(h,h)*14.)*1.2; k*=mix(uTwi*2.4,vec3(1.),uLit); gl_FragColor=vec4(k+c.rgb,(.35+.55*rim)*c.a);}",!1),t.add(this.sp.m,this.wt.m),this.q=[]}px(t){this.sp.m.material.uniforms.uPx.value=t,this.wt.m.material.uniforms.uPx.value=t}spark(t,e,i,n,s=1,a=1,o=.16,l=.9,c=.6,h=.4){for(let u=0;u<s;u++){let f=rt(Ae),d=rt(-.3,1),p=a*rt(.3,1);this.sp.add(t,e,i,Nt(f)*p,d*p+c*a*.6,$(f)*p,n.r*1.3+.12,n.g*1.3+.12,n.b*1.3+.12,o*rt(.5,1.25),l*rt(.6,1.3),h,1.4)}}drop(t,e,i,n,s,a,o=1,l=null){this.wt.add(t,e,i,n,s,a,l?l.r*.4:0,l?l.g*.4:0,l?l.b*.4:0,rt(.03,.1)*o,rt(.6,1.2),6.5,.2,1)}splash(t,e,i=1,n=null){for(let s=0;s<16*i;s++){let a=rt(Ae),o=rt(.1,.4)*i;this.drop(t+Nt(a)*o,.05,e+$(a)*o,Nt(a)*rt(.4,1.5)*i,rt(1.2,3.2)*(.6+.4*i),$(a)*rt(.4,1.5)*i,1,n)}}bloom(t,e,i,n,s,a=5){for(let l=0;l<130;l++){let c=Math.acos(1-2*(l+.5)/130),h=l*2.39996,u=a*(l%3?1:.55)*rt(.93,1.05),f=l%3?n:s;this.sp.add(t,e,i,$(c)*Nt(h)*u,Nt(c)*u,$(c)*$(h)*u,f.r*1.5+.1,f.g*1.5+.1,f.b*1.5+.1,rt(.55,.9),rt(1.5,2.4),.55,1.25)}}tick(t){this.sp.tick(t,1),this.wt.tick(t,0)}};var ti=hx.map(ii),$w=new Ct(0,1,0),zf=new sm,gx=new sm,lm=new Ct,Hr=new Ct,cm=r=>((r+jt)%Ae+Ae)%Ae-jt,qc=class{constructor(t,e){this.K=Li[t],this.i=t,this.g=Pi(this.K.n),this.g.frustumCulled=!1,e.add(this.g),this.a={o:null,p:new Ct,ry:0,s:1},this.h=null,this.pos=new Ct,this.jy=0,this.jv=0,this.sq=0,this.sv=0,this.ph=rt(Ae),this.yaw=0,this.look=null,this.lw=0,this.glow=0,this.gT=0,this.c=ti[this.K.h],this.tilt=0,this.alive=this.i%24<24,this.next=rt(2,9),this.on=!0}base(t,e){return t.o?(t.o.updateWorldMatrix(!0,!1),e.copy(t.p).applyMatrix4(t.o.matrixWorld)):e.copy(t.p)}place(t,e,i=0,n=1){return this.a={o:t,p:e.clone?e.clone():new Ct(...e),ry:i,s:n},this.h=null,this.yaw=i,this.jy=this.jv=0,this.base(this.a,this.pos),this}hop(t,e,i,{d:n=.72,h:s=1.7,s:a=1,cb:o,flip:l=0,wait:c=0}={}){let h=this.pos.clone();this.h={f:h,s0:this.a.s,y0:this.yaw,t:-c,d:n,h:s,cb:o,flip:l},this.a={o:t,p:e.clone?e.clone():new Ct(...e),ry:i,s:a},this.sv+=2.5}get busy(){return!!this.h}cheer(t=1){this.jy<=.02&&!this.h&&(this.jv=3.1*t,this.sv-=2.5*t)}squash(t=1){this.sv+=5.5*t}update(t,e,i){let n=this.g,s=this.a;if(n.visible=this.on,!this.on)return;this.base(s,lm);let a=s.s,o=s.ry,l=0;if(s.o?s.o.getWorldQuaternion(zf):zf.identity(),this.h){let d=this.h;d.t+=t;let p=Re(d.t/d.d);if(Hr.lerpVectors(d.f,lm,p),Hr.y+=d.h*4*p*(1-p),this.pos.copy(Hr),a=Pt(d.s0,s.s,p),o=d.y0+cm(s.ry-d.y0)*We(0,1,p),l=d.flip*p*Ae,d.t<0&&(this.sq=.22*We(-.18,0,d.t)),p>=1){let g=d.cb;this.h=null,this.sv=6.5,g&&g(this)}}else this.jv-=13*t,this.jy+=this.jv*t,this.jy<0&&(this.jv<-1&&(this.sv+=-this.jv*1.5),this.jy=0,this.jv=0),this.pos.copy(lm),this.pos.y+=this.jy*a,(this.next-=t)<0&&(this.next=rt(4,11),this.lively!==0&&this.cheer(rt(.35,.6)));let c=this.look||(i&&this.faceCam!==0?i.position:null);if(c&&!this.h){Hr.set(0,0,1).applyQuaternion(zf);let d=qe(Hr.x,Hr.z),p=cm(qe(c.x-this.pos.x,c.z-this.pos.z)-d-s.ry),g=this.look?3.2:this.faceCam||1.25;o=s.ry+Re(p,-g,g)}this.yaw+=cm(o-this.yaw)*(1-Fe(-t*(this.h?20:5))),this.sv+=(-this.sq*190-this.sv*11)*t,this.sq=Re(this.sq+this.sv*t,-.28,.34);let h=.012*$(e*2.3+this.ph),u=1-this.sq+h,f=1+this.sq*.55-h*.5;n.position.copy(this.pos),n.quaternion.copy(zf).multiply(gx.setFromAxisAngle($w,this.yaw)),l&&n.quaternion.multiply(gx.setFromAxisAngle(Hr.set(1,0,0),l)),n.scale.set(a*f,a*u,a*f),this.glow+=(this.gT-this.glow)*(1-Fe(-t*6)),n.emis(this.c,this.glow*(.75+.25*$(e*5+this.ph)))}};var gn=22,Zs=["palm","snow","mead","mush","volc"],Bf=class{constructor(t,e,i){this.water=e,this.fx=i;let n=this.g=new Se,s=this.b=new Se;n.add(s),t.add(n),this.x=0,this.z=0,this.ry=0,this.spd=0,this.y=.3,this.vy=0,this.roll=0,this.vr=0,this.pitch=0,this.vp=0,this.W=0,this.L=0,this.list=0,this.turn=0,this.time=0,this.rock=0,this.hull=Oe(s,"hull"),this.cabin=Oe(s,"cabin",0,am,1.98),this.mast=Oe(s,"mast",0,0,zr.z),Oe(s,"stay"),this.boom=new Se,this.boom.position.set(0,2.62,zr.z+.06),s.add(this.boom),Oe(this.boom,"boom"),this.sail=Oe(this.boom,"sail",0,.05,.06,0,1,{cloth:[.1,1.6,1.2,3.2]}),this.jib=Oe(s,"jib",0,1.93,-3.93,0,1,{cloth:[.07,1.8,1,3.6]}),this.up=0,this.upT=0,this.jibH=0,this.bellG=new Se,this.bellG.position.set(0,.78,-2.72),s.add(this.bellG),Oe(this.bellG,"bellpost"),this.bellG.scale.setScalar(1.35),this.bell=new Se,this.bell.position.set(0,.7,0),this.bellG.add(this.bell),this.bellM=Oe(this.bell,"bell",0,-.34,0,0,1),this.bs=0,this.bv=0,this.bellGlow=0,Oe(s,"anchor",1.02,.28,-2.25,jt/2+.55,.85);let a=new In(.14,20,14);this.on=new Float32Array(gn),this.onT=new Float32Array(gn),this.bc=new Float32Array(gn*3).fill(1),this.aOn=new Vi(this.on,1),this.aBC=new Vi(this.bc,3),a.setAttribute("aOn",this.aOn),a.setAttribute("aBC",this.aBC),this.bulbs=new us(a,new Le({uniforms:Dt,vertexShader:"attribute float aOn; attribute vec3 aBC; varying vec3 n,w,c; varying float o; void main(){o=aOn;c=aBC;mat4 M=modelMatrix*instanceMatrix;n=mat3(M)*normal;vec4 p=M*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",fragmentShader:"varying vec3 n,w,c; varying float o; uniform vec3 uSunW,uTwi; uniform float uNight,uLit; void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float nv=max(dot(N,V),0.);vec3 g=c*(.45+.5*max(dot(N,uSunW),0.)); g+=pow(max(dot(reflect(-V,N),uSunW),0.),60.)*1.2+pow(1.-nv,3.)*.35; g*=mix(uTwi*2.2,vec3(1.),uLit); vec3 l=c*1.9+vec3(1.)*pow(nv,3.)*1.5; gl_FragColor=vec4(mix(g,l,o),1.);}"}),gn),this.bulbs.frustumCulled=!1,this.bulbs.layers.enable(1),s.add(this.bulbs),this.bp=[...Array(gn)].map((c,h)=>{let u=ux((h+.75)/(gn+.5));return new Ct(u[0],u[1]-.13,u[2])}),this.halo=this.bp.map(c=>{let h=nn(1.5);return h.position.copy(c),h.visible=!1,s.add(h),h}),this.nb=0;let o=new we;this.bp.forEach((c,h)=>{o.position.copy(c),o.scale.setScalar(1e-4),o.updateMatrix(),this.bulbs.setMatrixAt(h,o.matrix)}),this.bsz=new Float32Array(gn),this.deco={},this.spin=[];let l=(c,h,u)=>{let f=new Se;f.visible=!1,u(f),s.add(f),(this.deco[c]||=[])[h]=f,f.s=0,f.k=0};l("palm",0,c=>Oe(c,"d_palm1")),l("snow",0,c=>{let h=Oe(c,"d_snow1",0,5.42,zr.z,0,1.15);this.star=h,c.hl=nn(3.2),c.hl.position.set(0,5.42,zr.z),c.hl.u.uC.value.set(.55,.9,1.2),c.add(c.hl)}),l("mead",0,c=>{for(let[h,u,f,d]of[[1.22,.98,1.55,1],[-1.22,.98,1.55,1],[.98,1.3,-1.72,.85],[-.98,1.3,-1.72,.85]]){let p=new Se;p.position.set(h,u,f),c.add(p);let g=Oe(p,"d_mead1",h>0?.06:-.06,.62,0,h>0?jt/2:-jt/2,d*1.05);this.spin.push(g);let m=new fe(new Rn(.022,.022,.72,8),vx);m.position.y=.28,m.layers.enable(1),m.castShadow=!0,p.add(m)}}),l("mush",0,c=>{this.lamps=[[1.33,.9,.55],[-1.33,.9,.55],[1.33,.92,-.62],[-1.33,.92,-.62],[1.12,1.16,2.35],[-1.12,1.16,2.35]].map(([h,u,f],d)=>{Oe(c,"d_mush1",h,u,f,d,.82);let p=nn(1.5);return p.position.set(h,u+.3,f),p.u.uC.value.set(.75,.5,1.25),c.add(p),p})}),l("volc",0,c=>Oe(c,"d_volc1",0,.92,-3.62,0,.95)),l("palm",1,c=>{this.parrot=Oe(c,"d_palm2",0,2.72,2.15,0,1.15)}),l("snow",1,c=>{this.hang=[[.86,1.24,1.36],[-.86,1.24,1.36],[0,1.5,-3.75]].map(([h,u,f])=>{let d=new Se;d.position.set(h,u,f),c.add(d),Oe(d,"d_snow2",0,-.46,0,0,1);let p=nn(1.7);return p.position.y=-.26,p.u.uC.value.set(.4,.95,1.2),d.add(p),d})}),l("mead",1,c=>{this.flag=Oe(c,"d_mead2",0,4.68,zr.z+.05,0,1,{cloth:[.1,3,1.5,6]})}),l("mush",1,c=>Oe(c,"d_mush2")),l("volc",1,c=>{this.ball=new Se,this.ball.position.set(0,3.5,3.9),c.add(this.ball),Oe(this.ball,"d_volc2",0,0,0,0,1.05),this.rope=new fe(new Rn(.012,.012,1,5),vx),this.rope.layers.enable(1),c.add(this.rope)}),this.pen=Zs.map((c,h)=>[-1,1].map(u=>{let f=.16+h*.155,d=Oe(s,"pennant",u*Pt(1.26,0,f),Pt(.74,4.3,f),zr.z-.35*(1-f),0,1.15,{cloth:[.07,6,2,7]});return d.visible=!1,d.s=0,d})),this.key=0}forward(t=new Ct){return t.set(-$(this.ry),0,-Nt(this.ry))}local(t,e=new Ct){return e.copy(t).applyMatrix4(this.b.matrixWorld)}slotAnchor(t){let e=Gc[t];return new Ct(e[0],e[2]??am,e[1])}slotYaw(t){return Gc[t][0]>0?jt/2:-jt/2}bump(t,e,i){this.vy-=.75*i,this.vr+=-t*i*.75,this.vp+=e*i*.1;let n=this.local(new Ct(t>0?1.5:-1.5,0,e));this.water.ripple(n.x,n.z,.55,-.1*i),this.water.ripple(this.x,this.z,1.7,.05*i),this.water.paint(n.x,n.z,.9,0,0,0,.55,.45)}ring(t=1){this.bv+=7*t}setBulb(t,e,i,n){if(t>=gn)return;let s=ti[e];this.bc[t*3]=s.r,this.bc[t*3+1]=s.g,this.bc[t*3+2]=s.b,this.aBC.needsUpdate=!0,this.onT[t]=i,n&&(this.on[t]=i),this.nb=Zt(this.nb,t+1),this.halo[t].u.uC.value.copy(s)}addBulb(t){let e=this.nb;return e>=gn?-1:(this.setBulb(e,t,0,!0),e)}clearBulbs(){this.nb=0,this.onT.fill(0)}setDeco(t,e,i,n){let s=this.deco[t]?.[e];s&&(s.k=i?1:0,n&&(s.s=s.k),i&&(s.visible=!0))}setPennant(t,e,i){for(let n of this.pen[t])n.visible=!0,i&&(n.s=1),n.mats.forEach(s=>{s.u.uTintC.value.set(e),s.u.uTintK.value=1})}clearPennants(){for(let t of this.pen)for(let e of t)e.visible=!1,e.s=0}update(t,e){let i=this.water,n=this.L+=(Re(this.W/10.5)-this.L)*(1-Fe(-t*3)),s=Nt(this.ry),a=$(this.ry),o=(A,C)=>i.height(this.x+A*s+C*a,this.z-A*a+C*s,e),l=o(0,-2.2),c=o(0,2.2),h=o(-1.1,0),u=o(1.1,0),f=(l+c+h+u)/4,d=(1-n)*(1-.92*i.calm(this.x,this.z)),p=Pt(.32,-.15,n)+f*Pt(1,.82,n),g=Pt(22,12,n),m=Pt(1.7,4.6,n);this.vy+=((p-this.y)*g-this.vy*m)*t,this.y+=this.vy*t;let v=(h-u)/2.2*-1*Pt(1.15,.3,n)+this.list*.055*Pt(1.3,.55,n)+d*d*.075*$(e*1.75)*(this.still?.6:1)+this.rock*.17*$(e*1.45)+this.turn*.1+this.up*.035*Pt(1,.4,n),_=Pt(15,9,n),S=Pt(.75,4.2,n);this.vr+=((-v-this.roll)*_-this.vr*S)*t,this.roll+=this.vr*t;let y=(l-c)/4.4*Pt(1,.55,n)+d*d*.022*$(e*1.3+1)+this.spd*.006+this.rock*.055*$(e*1.12+.7);this.vp+=((y-this.pitch)*14-this.vp*Pt(1.2,4,n))*t,this.pitch+=this.vp*t,this.roll=Re(this.roll,-.34,.34),this.g.position.set(this.x,0,this.z),this.g.rotation.y=this.ry,this.b.position.y=this.y,this.b.rotation.set(this.pitch,0,this.roll),this.g.updateMatrixWorld(!0),this.up+=(this.upT-this.up)*(1-Fe(-t*1.7));let b=this.up;this.sail.scale.set(1,.07+.93*b,.96+.04*b),this.jib.visible=b>.04,this.jib.scale.set(1,Zt(.02,b),Zt(.02,.25+.75*b)),this.jib.position.y=1.93,this.boom.rotation.order="YXZ",this.boom.rotation.y=-((.1+.22)*b+this.turn*.35+.03*b*$(e*.8)),this.boom.rotation.x=-(1-We(0,.55,b))*1.42,this.jib.rotation.y=-(.12*b+this.turn*.15),this.bv+=(-this.bs*60-this.bv*1.4)*t,this.bs+=this.bv*t,this.bell.rotation.x=Re(this.bs,-1.1,1.1)-this.pitch,this.bellM.emis(Jw,this.bellGlow*(.5+.5*$(e*4.5)));let M=jw,x=!1;this.log2&&this.log2();for(let A=0;A<gn;A++){let C=A<this.nb?1:0;ui(this.bsz[A]-C)>.002&&(this.bsz[A]=Vt(this.bsz[A],C,7,t),M.position.copy(this.bp[A]),M.scale.setScalar(Zt(1e-4,this.bsz[A])),M.updateMatrix(),this.bulbs.setMatrixAt(A,M.matrix),x=!0),this.on[A]=Vt(this.on[A],this.onT[A],6,t);let N=this.halo[A];N.visible=this.on[A]>.02,N.visible&&(N.u.uK.value=this.on[A]*(.4+.06*$(e*3+A*1.7))*(.45+.55*Dt.uNight.value)+(N.fl=(N.fl||0)*Fe(-t*4)))}x&&(this.bulbs.instanceMatrix.needsUpdate=!0),this.aOn.needsUpdate=!0;for(let A in this.deco)for(let C of this.deco[A])C&&(ui(C.s-C.k)>.001&&(C.v=(C.v||0)+((C.k-C.s)*90-(C.v||0)*9)*t,C.s+=C.v*t,C.k===0&&C.s<.02&&(C.s=0,C.visible=!1)),C.scale.setScalar(Zt(.001,C.s)));for(let A of this.pen)for(let C of A)C.visible&&C.s<1&&(C.s=se(1,C.s+t*2),C.scale.setScalar(1.15*C.s));let w=1.2+this.spd*.9;if(this.spin.forEach((A,C)=>A.rotation.z-=t*w*(1+C*.13)),this.star){this.star.rotation.y=e*.6;let A=this.deco.snow[0];A.hl.u.uK.value=(.1+.75*Dt.uNight.value)*this.glowK()}if(this.lamps&&this.lamps.forEach((A,C)=>A.u.uK.value=(.03+.55*Dt.uNight.value*(.9+.1*$(e*3+C)))*this.glowK()),this.hang&&this.hang.forEach((A,C)=>{A.rotation.z=-this.roll+.1*$(e*1.9+C),A.rotation.x=-this.pitch,A.children[1].u.uK.value=(.05+.6*Dt.uNight.value)*this.glowK()}),this.ball){let A=this.ball;A.position.set(-2+.35*$(e*.5),4.35+.18*$(e*.9),4.2+.25*$(e*.37)),A.rotation.y=e*.15;let C=hm.set(0,1.45,2.95),N=xx.copy(A.position);N.y+=.1,this.rope.position.lerpVectors(C,N,.5),this.rope.scale.y=C.distanceTo(N),this.rope.quaternion.setFromUnitVectors(Qw.set(0,1,0),N.sub(C).normalize())}this.parrot&&(this.parrot.position.y=2.7+.04*ui($(e*4)),this.parrot.position.x=-$(this.boom.rotation.y)*-2.2,this.parrot.rotation.y=.5*$(e*.7)+jt);let P=this.spd;if(P>.4){let A=hm.copy(this.forward(xx));if(this.wk=(this.wk||0)+t*P,this.wk>.3){this.wk=0;let C=se(1,P/5);for(let N of[-1,1]){let U=this.x+A.x*2.6-A.z*N*.75,O=this.z+A.z*2.6+A.x*N*.75;i.paint(U,O,.42,0,0,0,.62*C),i.ripple(U,O,.45,.055*C);let G=this.x-A.x*.4-A.z*N*1.32,q=this.z-A.z*.4+A.x*N*1.32;i.paint(G,q,.3,0,0,0,.42*C)}i.paint(this.x-A.x*3,this.z-A.z*3,.85,0,0,0,.78*C),i.ripple(this.x-A.x*3,this.z-A.z*3,.7,-.05*C)}if(rt()<t*P*5){let C=rt()<.5?-1:1,N=this.local(hm.set(C*.35,-this.y+.1,-3.1));this.fx.drop(N.x,N.y,N.z,-A.z*C*rt(.5,1.3)+A.x*P*.5,rt(.8,1.7),A.x*C*rt(.5,1.3)+A.z*P*.5)}}else rt()<t*1.2&&i.ripple(this.x,this.z,1.6,.012+.02*ui(this.vr))}glowK(){return this.gk??1}},vx=new Xn({color:16774372,roughness:.6}),Jw=ii(16765040),jw=new we,hm=new Ct,xx=new Ct,Qw=new Ct;var SE=new Ct,ME=new Ct,kf=class{constructor(t){this.g=new Se,this.m=Pi("dolphin"),this.g.add(this.m),t.add(this.g),this.p=new Ct,this.v=new Ct,this.leap=null,this.st=new Ct,this.dep=-.95,this.depT=-.95,this.ph=rt(Ae),this.g.rotation.order="YZX",this.r=null,this.c=new lt(.5,.8,1),this.sc=1.25,this.g.scale.setScalar(this.sc),this.fr=0,this.on=!0,this.ry=0}jump(t=1.7,e=1.05,i=null,n=0){return this.leap||!this.on?!1:(this.leap={t:0,d:e,h:t,y0:this.p.y,tgt:i,f:this.p.clone(),spin:n,in:0},!0)}update(t,e,i,n,s,a){let o=this.g;if(o.visible=this.on,!this.on)return;let l=Nt(i.ry),c=$(i.ry),h=this.st.x+.35*$(e*.7+this.ph),u=this.st.z+.5*$(e*.5+this.ph*2),f=i.x+h*l+u*c,d=i.z-h*c+u*l,p=s.height(this.p.x,this.p.z,e),g,m=0,v=0;if(this.fr+=t,this.leap){let y=this.leap;y.t+=t;let b=y.t/y.d;if(y.tgt){let M=We(0,.55,b);this.p.x=Pt(y.f.x,y.tgt.x,M),this.p.z=Pt(y.f.z,y.tgt.z,M)}else this.p.x=Vt(this.p.x,f,2,t),this.p.z=Vt(this.p.z,d,2,t);g=Pt(y.y0,this.depT,b)+y.h*4*b*(1-b)+.15*$(b*jt),m=Nt(b*jt)*.95,v=y.spin*Ae*We(.1,.9,b),!y.in&&g>-.1&&(y.in=1,n.splash(this.p.x,this.p.z,.8,this.c),s.ripple(this.p.x,this.p.z,.7,.22),s.paint(this.p.x,this.p.z,.7,this.c.r*.5,this.c.g*.5,this.c.b*.5,.7),this.cb&&this.cb(0)),y.in===1&&b>.5&&g<0&&(y.in=2,n.splash(this.p.x,this.p.z,1.15,this.c),s.ripple(this.p.x,this.p.z,.8,-.3),s.paint(this.p.x,this.p.z,.9,this.c.r*.8,this.c.g*.8,this.c.b*.8,.9,.5),this.r&&this.r.squash(.8),this.cb&&this.cb(1)),b>=1&&(this.leap=null,this.dep=this.depT)}else{this.p.x=Vt(this.p.x,f,1.6,t),this.p.z=Vt(this.p.z,d,1.6,t),this.dep=Vt(this.dep,this.depT,1.8,t);let y=s.calm(this.p.x,this.p.z),b=$(e*2.6+this.ph);g=this.dep+p+.13*b*(1-.7*y),m=Nt(e*2.6+this.ph)*.16*(1-.5*y)}this.p.y=g;let _=-i.ry;o.position.copy(this.p);let S=i.ry+jt/2;this.ry=S,o.rotation.set(v,S,m),this.m.rotation.z=.05*$(e*7+this.ph),this.m.rotation.y=.04*$(e*3.1+this.ph),a&&g>-.55&&!(this.leap&&g>.25)&&(this.tr=(this.tr||0)+t,this.tr>.16&&(this.tr=0,s.paint(this.p.x+$(i.ry)*.9,this.p.z+Nt(i.ry)*.9,.34,this.c.r*a,this.c.g*a,this.c.b*a,.3)))}},_x=new Ct(.2,.27,0);var tT=new Ct,yx=ii(16761976),eT=(()=>{let r=Te.light,t=Ke(r,0,0,sn(r));return[t[0],t[2]]})(),Hf=class{constructor(t){this.g=t,this.on=!1,this.pod=[...Array(16)].map(()=>{let e=new kf(t.world.scene);return e.on=!1,e}),this.riders=[]}start(t){this.g.sea.hideAll();let e=this.g,i=e.ship,n=e.world;this.on=!0,this.t=0,this.log=t,this.ev=0,this.q=[],this.beat=.46,this.free=!1,this.done=!1,this.vis=t.visited.slice(0,6),this.end=0,this.tH=0,this.dk=0,this.lk=0,this.ct=0,this.lampK=0,this.rg=[],this.cR=3,this.cRT=3.5,this.cK=this.cKT=0,this.wide=0,this.rT=1.25,this.still=0,i.x=0,i.z=-46,i.ry=0,i.spd=3.2,i.turn=0,i.upT=1,this.spd=3.2,this.adv=.55,Dt.uScroll.value.set(0,0),n.setTod(4),Dt.uSea.value=2.1,e.rough=1.35,this.touched=0,i.gk=0,i.cabin.gl(0),i.hull.gl(0),n.beamK=0;for(let a in n.isl){let o=n.isl[a];o.halo.visible=!1,o.lit=0,o.litT=0,o.m.gl(a==="light"?0:.12)}let s=t.deliv.slice(-14);this.D=s,this.pod.forEach((a,o)=>{a.on=o<s.length||o<4;let l=o%2?1:-1,c=Ne(o/2);a.st.set(l*(2.9+c%3*1.25+(c>2?.5:0)),0,-3.4+c*1.35+(o%4===3?.5:0)),a.p.set(i.x+a.st.x*1.6,-2.2,i.z+a.st.z+9),a.dep=a.depT=-1.15,a.r=null,s[o]&&a.c.copy(ti[Li[s[o].i].h])}),this.riders.forEach(a=>{a.on=!1,a.g.visible=!1}),this.used=s.map((a,o)=>{let l=e.riderFor(a.i);return l.on=!1,l.lively=0,l}),i.nb=0,i.onT.fill(0),i.on.fill(0),i.bsz.fill(0),s.forEach(a=>i.addBulb(Li[a.i].h)),e.cam.cut("cHush"),e.audio.hush()}at(t){return this.t-this.dt<t&&this.t>=t}lead(t){let e=this.pod[t],i=this.g.ship,n=this.used[t],s=this.D.length,a=(t+1)/s;if(!e)return;let o=e.c;i.onT[t]=1,i.halo[t].fl=1.4;let l=i.bp[t],c=i.local(l,tT);this.g.fx.spark(c.x,c.y,c.z,o,9,1,.18,1,.3),this.g.audio.friend(Li[this.D[t].i],t,s),e.depT=-.24,e.dep=-.5,e.p.set(i.x+e.st.x*.95,-.9,i.z+e.st.z+1),n&&(n.on=!0,n.place(e.g,_x,jt/2,.74),n.faceCam=1,e.r=n,n.lively=0),e.jump(Pt(1.7,.95,a),Pt(1.2,1.6,a)),this.later(Pt(1,1.4,a),()=>this.ringAt(e.p.x,e.p.z,.9,o,!0)),this.cKT=Pt(.12,.86,a*a*(3-2*a)),this.cRT=Pt(4.5,15,a),this.rT=Pt(1.15,.22,a),i.vr+=(t%2?-1:1)*.1*(1-a);for(let h of this.log.aboard)rt()<.4*(1-a)+.1&&h.cheer(.6)}update(t){if(!this.on)return;let e=this.g,i=e.ship,n=e.world,s=e.audio,a=e.cam;this.dt=t,this.t+=t;let o=this.t,l=this.D.length,c=this.vis.length,h=Re(12/Zt(1,l),.78,1.6),u=4.2,f=9.4,d=f+1.6,p=d+1.1+c*1+.8,g=p+l*h+.5,m=g+5.8;this.end||(o<.1&&(i.still=!1),i.spd=Vt(i.spd,o<u?2.4:o<p?4:o<g?3:1.5,.7,t),Dt.uScroll.value.y-=(i.spd-this.adv)*t,i.z-=this.adv*t,i.z<-63&&(this.adv=Vt(this.adv,0,2,t)),i.x=1.2*$(o*.16),i.turn=.25*Nt(o*.16)*(1-.8*this.cK)),this.at(2.6)&&a.to("cFar",3.2),this.at(u)&&(s.lampOn(),n.isl.light.m.gl(1)),o>u&&(n.beamK=Vt(n.beamK,o>g?.55:1,o>g?.6:2.2,t));{let _=qe(i.x-n.lp.x,i.z-n.lp.z),S=Re((o-u)/(f-.7-u));o<f+2.5?n.beamA=_-(1-S*S*(3-2*S))*2.6:n.beamA=_+.4*$((o-f-2.5)*.3)}if(this.at(f-.7)){this.lampK=1,s.touch(),e.flash(.14),a.to("cSide",2.4),i.ring(.6),i.cabin.gl(1),i.hull.gl(1);for(let _ of this.log.aboard)_.cheer(1)}this.lk=Vt(this.lk||0,this.lampK,2.5,t),i.gk=Vt(i.gk,this.dk||0,3,t),n.lamp("ship",i.x,2.2,i.z,13,16767392,this.lk*1.25),this.at(d)&&a.to("cBack",2.6),this.vis.forEach((_,S)=>{if(this.at(d+1.1+S*1)){let y=n.isl[_];y.litT=1,y.halo.visible=!0,y.m.gl(1),s.answer(S),i.deco[_]?.forEach(b=>{b&&b.k&&(b.v=(b.v||0)+3)}),this.dk=(S+1)/c}});let v=0;for(let _ of this.vis){let S=n.isl[_];S.lit=Vt(S.lit,S.litT,2,t),S.halo.u.uK.value=S.lit*(.72+.1*$(o*1.7+v)),n.lamp("i"+v,S.I.x,5,S.I.z,15,S.I.c,S.lit*1.3*(v<5?1:0)),v++}this.at(p-1.1)&&(l>4?a.to("cSide",3):a.to("cNagi",5)),l>4&&this.at(g-6.2)&&a.to("cNagi",5.8);for(let _=0;_<l;_++)this.at(p+_*h)&&this.lead(_);if(this.at(g)&&(this.cKT=1,this.wide=1,this.rT=0,s.still(),this.ringAt(i.x,i.z,1,yx,!0),this.still=1),this.wide&&this.cR<120?this.cR+=(5+this.cR*.55)*t:this.wide||(this.cR=Vt(this.cR,this.cRT,1.6,t)),this.cK=Vt(this.cK,this.cKT,this.end>1?.5:1.7,t),i.rock=Vt(i.rock,this.end?0:(1-this.cK)**1.5,1.5,t),o<p&&rt()<t*1.6&&uo(this.log.aboard)?.cheer(rt(.4,.7)),Dt.uCalm.value.set(i.x,i.z,this.cR,this.cK),e.rough=Vt(e.rough??1,this.rT,1.4,t),this.at(m)&&(this.free=!0,this.runT=0,s.nagi(),this.auto=4.5),this.free&&!this.end){if(this.runT+=t,e.play.idle>3&&(this.auto-=t)<0){this.auto=rt(4.5,6);let S=this.pod.filter(b=>b.on&&!b.leap),y=S[Ne(rt(S.length))];y&&(y.jump(.75,1.9),this.later(1.75,()=>this.ringAt(y.p.x,y.p.z,.8,y.c)))}let _=[["cNagi2",11],["cLow",23],["cNagi",35],["cNagi2",47]];for(let[S,y]of _)this.runT-t<y&&this.runT>=y&&a.to(S,7);this.runT>30&&(e.play.idle>2.5||this.runT>60)&&this.arrive()}this.q=this.q.filter(_=>{if(o<_[0])return!0;_[1]()}),this.rings(t);for(let _ of this.pod)_.on&&(_.depT<-1&&o>1.5&&(_.depT=-1.15),_.update(t,e.time,i,e.fx,e.water,.38*(1-.75*this.cK)));this.end&&this.arriving(t),this.on&&(n.focus.set(i.x,0,i.z-(this.end?4:0)),n.shR=16)}later(t,e){this.q.push([this.t+t,e])}ringAt(t,e,i,n,s){let a=Dt.uScroll.value,o=this.rg;o.length>=ys&&o.shift(),o.push({x:t+a.x,z:e+a.y,r:.1,k:i,c:n||yx,hit:new Set,mute:s})}rings(t){let e=Dt.uScroll.value,i=Dt.uRing.value,n=Dt.uRingC.value;this.nt=Zt(0,(this.nt||0)-t),this.rg=this.rg.filter(s=>s.r<26);for(let s of this.rg)if(s.r+=t*(3.1+s.r*.1),!s.mute){for(let a=0;a<this.used.length;a++){let o=this.used[a];if(s.hit.has(a)||!o.on)continue;let l=re(o.pos.x+e.x-s.x,o.pos.z+e.y-s.z);l<=s.r&&(s.hit.add(a),this.hum(o,a,s.k*Fe(-l*.1)))}for(let a of this.log.aboard)if(!s.hit.has(a)&&a.on){let o=re(a.pos.x+e.x-s.x,a.pos.z+e.y-s.z);o<=s.r&&(s.hit.add(a),this.hum(a,-1,s.k*Fe(-o*.1)))}}for(let s=0;s<ys;s++){let a=this.rg[s];if(!a){i[s].w=0;continue}i[s].set(a.x-e.x,a.z-e.y,a.r,a.k*se(1,a.r*2)*Fe(-a.r*.1)*(1-We(18,26,a.r))),n[s].set(a.c.r,a.c.g,a.c.b)}}hum(t,e,i){let n=this.nt;n>.55||(this.nt=n+.085,this.later(n,()=>{this.g.audio.hum(t.K,i),t.cheer(.42);let s=this.g.ship;e>=0&&e<gn&&(s.halo[e].fl=.8*i),this.g.fx.spark(t.pos.x,t.pos.y+1.05,t.pos.z,t.c,3,.5,.15,1.2,.8,.1)}))}tap(t){if(this.end>1||this.t<1)return;this.free&&(this.touched=1),this.ringAt(t.x,t.z,1),this.g.water.ripple(t.x,t.z,.45,-.12),this.g.water.paint(t.x,t.z,.5,.5,.42,.25,.05),this.g.audio.drop(t.x);let e=null,i=1e9;for(let n of[...this.used,...this.log.aboard])if(n.on){let s=re(n.pos.x-t.x,n.pos.z-t.z);s<i&&(i=s,e=n)}e&&(this.rg[this.rg.length-1].hit.add(this.used.indexOf(e)>=0?this.used.indexOf(e):e),this.later(.16,()=>this.hum(e,this.used.indexOf(e),1)))}touch(t){t.cheer(.9),this.g.audio.voice(t.K,.75),this.g.fx.spark(t.pos.x,t.pos.y+1,t.pos.z,t.c,10,1.1,.17,1,.7),this.end<2&&this.ringAt(t.pos.x,t.pos.z,.8,t.c)}drag(t){let e=this.D;this.hue=(this.hue||0)+.06;let i=Zt(1,e.length),n=Ne(this.hue)%i,s=c=>ti[e.length?Li[e[c%i].i].h:2],a=s(n),o=s(n+1),l=this.hue%1;this.g.water.paint(t.x,t.z,.42,Pt(a.r,o.r,l)*.9+.08,Pt(a.g,o.g,l)*.9+.08,Pt(a.b,o.b,l)*.9+.08,0),this.g.water.ripple(t.x,t.z,.3,-.03),rt()<.4&&this.g.fx.spark(t.x,.1,t.z,a,1,.5,.15,1.2,.8,.1)}arrive(){if(this.end)return;let t=this.g,e=t.ship;this.end=1,this.et=0,this.free=!1,this.z0=e.z,this.x0=e.x,this.v0=e.spd,this.s0=Dt.uScroll.value.y,this.ph0=0,t.cam.to("cPier",5.5),t.audio.arrive();let i=t.play,[n,s]=eT,a=re(n-e.x,s-e.z);i.path={t:0,a:[e.x,e.z],b:[n,s],va:[0,-a*1.1],vb:[a*1,0],ry0:e.ry,ry1:-jt/2,L:a,d:7.2,v0:e.spd},this.dk1=!1,this.pod.forEach((o,l)=>{let c=Ne(l/7),h=l%7;o.st.set(3.5+c*1.75,0,-5.4+h*1.75+c*.8)}),this.hops=[]}arriving(t){let e=this.g,i=e.ship,n=e.world,s=Te.light;this.et+=t;let a=this.et,o=u=>a-t<u&&a>=u;if(Dt.uScroll.value.y-=Zt(0,1-a/2.5)*3.5*t,n.beamA=Vt(n.beamA,.55*$(e.time*.3),1,t),!this.dk1&&e.play.docking(t)){this.dk1=a,i.still=!0,i.upT=0,e.audio.bellRing(.5);let u=this.log.aboard,f=u.length,d=0;u.forEach((p,g)=>{let m=f<2?0:Pt(-3.7,3.7,g/(f-1))*se(1,f/7),v=ts(s,0)+Br.len-.72;this.hops.push([a+.5+g*.24,p,new Ct(...Ke(s,m,Br.y,v)),1,1])}),this.used.forEach((p,g)=>{let m=this.D.length,v=g%2,_=Pt(-4.7,4.7,m<2?.5:g/(m-1)),S=ts(s,qe(_,6.5))*Nt(qe(_,6.5))-1.15-v*1.15;this.hops.push([a+.9+f*.24+g*.26,p,new Ct(...Ke(s,_,es(s,_,S),S)),.92,0])}),this.tH=a+1.2+f*.24+this.D.length*.26+.9}for(let u of this.hops)if(!u.done&&a>=u[0]){u.done=1;let f=u[1],d=u[4];if(f.look=null,f.faceCam=1,f.lively=1,d){let p=e.play.aboard.indexOf(f);p>=0&&(e.play.aboard[p]=null),e.play.recount(),i.vy+=.4}else this.pod.forEach(p=>{p.r===f&&(p.r=null)});e.audio.hop(),f.hop(null,u[2],0,{d:.95,h:d?2:3.6,s:u[3],flip:rt()<.3?1:0,cb:p=>{e.audio.step1(p.K),rt()<.5&&e.audio.voice(p.K,.6),e.fx.spark(p.pos.x,p.pos.y+.4,p.pos.z,p.c,10,1.4,.18,.8,.8),p.cheer(.8)}})}if(!this.tH)return;let l=a-this.tH,c=u=>l-t<u&&l>=u,h=this.hops.map(u=>u[1]);if(c(0)&&(this.end=2,e.cam.to("cDawn",5),e.audio.dawn(),e.play.finish()),l>0){n.setTod(Vt(n.tod,5,.55,t)),n.beamK=Vt(n.beamK,l>3?0:.55,.8,t),this.lampK=l>3?0:1;for(let u of this.vis)n.isl[u].litT=l>2.5?0:1;l>2.6&&(this.cKT=.25,this.rT=.8,Dt.uSea.value=Vt(Dt.uSea.value,.6,.6,t))}c(3)&&e.sea.dawn(),c(3.6)&&(e.audio.song(!0),this.pod.forEach((u,f)=>u.on&&e.play.later(.2+f*.3,()=>u.jump(2,1.2)))),l>3.6&&l<12&&(this.ct-=t)<0&&(this.ct=.22,uo(h)?.cheer(rt(.7,1.15)),rt()<.3&&uo(this.pod.filter(u=>u.on))?.jump(rt(1.5,2.1),1.15)),c(8.4)&&(i.ring(1),e.audio.bellRing(.8),i.upT=1,e.audio.sailUp()),l>9.6&&(i.still=!1,i.spd=Vt(i.spd,4.5,.7,t),i.x+=i.spd*t),c(10.6)&&(e.cam.to("cUp",3.4),h.forEach((u,f)=>e.play.later(f*.06,()=>u.cheer(1)))),l>12.8&&(e.fade=se(1,(l-12.8)/1.1)),l>14.1&&(this.stop(),e.sea.hideAll(),e.play.again())}stop(){let t=this.g,e=t.world;this.on=!1;for(let i of this.pod)i.on=!1,i.g.visible=!1,i.r=null;for(let i in e.isl){let n=e.isl[i];n.halo.visible=!1,n.lit=n.litT=0}e.beamK=0,this.lk=this.lampK=0,this.rg=[];for(let i of Dt.uRing.value)i.w=0;Dt.uCalm.value.w=0,t.rough=1,t.ship.rock=0}};var Bi=[0,2,4,7,9,12,14,16],iT=261.63,Wt=r=>iT*kr(2,r/12),Gr=[0,2,4,7,9],Gf=.23,Sx=[[[0,7,2],[2,9,1],[3,7,2],[5,4,1]],[[0,9,2],[2,12,1],[3,9,3]],[[0,5,2],[2,9,1],[3,12,2],[5,9,1]],[[0,7,5]],[[0,7,2],[2,9,1],[3,7,2],[5,4,1]],[[0,0,2],[2,4,1],[3,9,3]],[[0,5,1],[1,7,1],[2,9,1],[3,11,2],[5,14,1]],[[0,12,5]]],Vf=[[0,4,7],[-3,0,4],[-7,-3,0],[-5,-1,2],[0,4,7],[-3,0,4],[-7,-3,0],[0,4,7]],Wf=class{constructor(){this.c=null,this.next=0,this.step=0,this.mode="calm",this.lv=0,this.tm=0,this.t0=0}unlock(){if(!this.c){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;try{this.init(new t({latencyHint:"interactive"}))}catch{this.c=null;return}}this.c.state!=="running"&&this.c.resume().catch(()=>{})}init(t){this.c=t;let e=this.m=t.createGain();e.gain.value=0,e.gain.linearRampToValueAtTime(.62,t.currentTime+1.2);let i=t.createDynamicsCompressor();i.threshold.value=-16,i.ratio.value=8,i.attack.value=.004,i.release.value=.25;let n=t.createBiquadFilter();n.type="lowpass",n.frequency.value=7e3,e.connect(n).connect(i).connect(t.destination);let s=t.sampleRate*2.4|0,a=t.createBuffer(2,s,t.sampleRate);for(let u=0;u<2;u++){let f=a.getChannelData(u),d=0;for(let p=0;p<s;p++){let g=p/s;d+=(rn()*2-1-d)*(.55-.45*g),f[p]=d*kr(1-g,2.6)}}this.rv=t.createConvolver(),this.rv.buffer=a;let o=t.createGain();o.gain.value=.55,this.rv.connect(o).connect(e);let l=this.nb=t.createBuffer(1,t.sampleRate*3,t.sampleRate),c=l.getChannelData(0);for(let u=0;u<c.length;u++)c[u]=rn()*2-1;let h=(u,f,d)=>{let p=t.createBufferSource();p.buffer=l,p.loop=!0,p.playbackRate.value=rt(.9,1.1);let g=t.createBiquadFilter();g.type=u,g.frequency.value=f,g.Q.value=d;let m=t.createGain();return m.gain.value=0,p.connect(g).connect(m).connect(e),p.start(0,rt(2)),{b:g,g:m}};this.sea=h("lowpass",480,.3),this.wash=h("bandpass",1100,.4),this.next=t.currentTime+.4}get live(){return this.c&&(this.c.state==="running"||this.offline)}v(t,{t:e=0,g:i=.12,d:n=1.2,a:s=.004,kind:a=0,wet:o=.4}={}){let l=this.c;if(!this.live)return;let c=l.currentTime+Zt(0,e),h=a===0?[[1,1,1],[2,.28,.7],[3.01,.1,.4]]:a===1?[[1,1,1],[3.93,.2,.16],[9.2,.04,.05]]:a===2?[[1,.8,1],[1.003,.8,1],[2,.12,.8]]:a===4?[[1,1,1],[2,.16,.9],[3,.05,.8]]:[[1,1,1],[2.76,.22,.5],[5.4,.07,.25]],u=l.createGain();if(u.gain.value=1,u.connect(this.m),o){let f=l.createGain();f.gain.value=o,u.connect(f).connect(this.rv)}for(let[f,d,p]of h){let g=l.createOscillator(),m=l.createGain();g.type=a===2?"triangle":"sine",g.frequency.value=t*f;let v=n*p;if(m.gain.setValueAtTime(0,c),m.gain.linearRampToValueAtTime(i*d,c+s),a===2||a===4){if(m.gain.setValueAtTime(i*d,c+Zt(s,v*.5)),m.gain.linearRampToValueAtTime(0,c+v+s),a===4){let _=l.createOscillator(),S=l.createGain();_.frequency.value=5,S.gain.value=t*f*.006,_.connect(S).connect(g.frequency),_.start(c),_.stop(c+v+s+.1)}}else m.gain.exponentialRampToValueAtTime(4e-4,c+s+v);g.connect(m).connect(u),g.start(c),g.stop(c+v+s+.1)}}puff(t,e,i,n=0,s=.7,a=t,o="bandpass"){let l=this.c;if(!this.live)return;let c=l.currentTime+n,h=l.createBufferSource(),u=l.createBiquadFilter(),f=l.createGain();h.buffer=this.nb,h.playbackRate.value=rt(.8,1.2),u.type=o,u.Q.value=s,u.frequency.setValueAtTime(t,c),u.frequency.exponentialRampToValueAtTime(Zt(40,a),c+i),f.gain.setValueAtTime(0,c),f.gain.linearRampToValueAtTime(e,c+se(.03,i*.3)),f.gain.exponentialRampToValueAtTime(4e-4,c+i),h.connect(u).connect(f).connect(this.m),h.start(c,rt(2)),h.stop(c+i+.05)}voc(t,e,i,{g:n=.1,t:s=0,trem:a=0,td:o=.5,type:l="sawtooth",wet:c=.25}={}){let h=this.c;if(!this.live)return;let u=h.currentTime+s,f=h.createOscillator(),d=h.createGain(),p=h.createGain(),g=h.createBiquadFilter();f.type=l;let m=t.length-1;f.frequency.setValueAtTime(t[0],u),t.forEach((y,b)=>b&&f.frequency.exponentialRampToValueAtTime(y,u+i*b/m)),g.type="lowpass",g.frequency.value=2600,g.Q.value=.3,d.gain.setValueAtTime(0,u),d.gain.linearRampToValueAtTime(n,u+se(.05,i*.25)),d.gain.setValueAtTime(n,u+i*.6),d.gain.linearRampToValueAtTime(0,u+i);let v=(y,b)=>{let M=h.createBiquadFilter(),x=h.createGain();M.type="bandpass",M.Q.value=5,M.frequency.setValueAtTime(e[0][y],u),e.forEach((w,P)=>P&&M.frequency.linearRampToValueAtTime(w[y],u+i*P/(e.length-1))),x.gain.value=b,f.connect(M).connect(x).connect(d)};v(0,1.5),v(1,.8);let _=h.createGain();if(_.gain.value=.12,f.connect(_).connect(d),a){let y=h.createOscillator(),b=h.createGain(),M=h.createGain();M.gain.value=1-o/2,y.frequency.value=a,b.gain.value=o/2,y.connect(b).connect(M.gain),d.connect(M).connect(g),y.start(u),y.stop(u+i+.05)}else d.connect(g);g.connect(p).connect(this.m);let S=h.createGain();S.gain.value=c,p.connect(S).connect(this.rv),f.start(u),f.stop(u+i+.05)}voice(t,e=1,i=0){let n=Wt(Bi[t.h]),s=.085*e;switch(t.v){case"low":this.voc([150,175,150],[[420,800],[560,950],[400,800]],.38,{g:s,t:i}),this.voc([165,140],[[420,800],[380,760]],.26,{g:s*.8,t:i+.42});break;case"roar":this.voc([120,185,130],[[400,900],[720,1150],[420,850]],.62,{g:s*1.05,t:i,trem:26,td:.35});break;case"hum":this.voc([230,262,245],[[330,900],[380,1e3],[330,900]],.6,{g:s,t:i,type:"triangle"});break;case"ribbit":for(let a of[0,.24])this.voc([210,300],[[650,1300],[900,1700]],.19,{g:s*.9,t:i+a,trem:38,td:.8});break;case"honk":for(let a of[0,.2])this.voc([330,370,310],[[700,1500],[800,1600],[650,1400]],.16,{g:s*.8,t:i+a});break;case"toot":this.voc([300,330,520,470],[[600,1200],[700,1400],[950,1700],[800,1500]],.7,{g:s*.85,t:i,trem:18,td:.18});break;case"squeak":[0,.13].forEach((a,o)=>this.v(Wt(24+Bi[t.h]/2+o*3),{t:i+a,g:s*.4,d:.12,a:.02,kind:4,wet:.3}));break;case"chirp":for(let a of[0,.19])this.voc([420,760,640],[[500,1500],[800,2100],[700,1900]],.16,{g:s*.75,t:i+a});break;case"meow":this.voc([500,720,640,470],[[500,1500],[950,1700],[850,1400],[450,900]],.62,{g:s*.72,t:i});break;case"baa":this.voc([340,330],[[720,1250],[680,1200]],.62,{g:s*.85,t:i,trem:9,td:.75});break;case"oink":for(let a of[0,.2])this.voc([190,250,200],[[480,1300],[620,1500],[480,1200]],.15,{g:s,t:i+a}),this.puff(500,.02*e,.1,i+a,1.5,700);break;case"drum":for(let[a,o]of[[0,1],[.16,.7],[.32,1]])this.v(150*(o>.8?1:1.2),{t:i+a,g:.13*e*o,d:.22,kind:1,wet:.15}),this.puff(260,.05*e*o,.1,i+a,.6,150);break;case"brass":[0,.17].forEach((a,o)=>this.voc([Wt(Bi[t.h]+(o?7:0))],[[900,1700],[1100,1900]],.24,{g:s*.6,t:i+a}));break;case"marimba":[0,4,7].forEach((a,o)=>this.v(n*kr(2,a/12),{t:i+o*.08,g:.1*e,d:.4,kind:1}));break;case"bell":[12,19].forEach((a,o)=>this.v(n*kr(2,a/12),{t:i+o*.1,g:.055*e,d:1,kind:3,wet:.6}));break;default:[12,7,12,16].forEach((a,o)=>this.v(n*kr(2,a/12),{t:i+o*.085,g:.045*e,d:.6,wet:.6}))}}pad(t,e,i,n){t.forEach(s=>this.v(Wt(s),{t:e,g:n,d:i,a:se(1,i*.3),kind:2,wet:.7}))}hop(){this.puff(420,.05,.25,0,.6,1200)}land(t,e){this.v(135-e*3,{g:.14,d:.24,kind:1,wet:.12}),this.puff(280,.07,.28,.02,.5,160,"lowpass"),this.v(Wt(Bi[t.h]-0),{t:.04,g:.1,d:1.2,kind:0}),this.voice(t,1,.14)}step1(t){this.v(Wt(Bi[t.h]),{g:.06,d:.5,kind:1})}bubble(){this.v(rt(500,800),{g:.02,d:.08,a:.02,kind:4})}bellRing(t=1){this.v(Wt(19),{g:.075*t,d:1.8,kind:3,wet:.6}),this.v(Wt(7),{g:.05*t,d:1.4,kind:0,wet:.5}),this.v(Wt(19),{t:.34,g:.055*t,d:1.8,kind:3,wet:.6})}horn(t=1){this.voc([Wt(-17),Wt(-17)],[[320,700],[340,720]],1.3,{g:.13*t,wet:.6}),this.voc([Wt(-10),Wt(-10)],[[420,800],[420,820]],1.3,{g:.07*t,wet:.6})}sailUp(){this.puff(300,.1,.9,0,.5,1300),this.puff(700,.06,.3,.75,.6,300);for(let t=0;t<6;t++)this.v(Wt(Gr[t%5]+12*Ne(t/5)),{t:.1+t*.08,g:.045,d:.9})}bulb(t){this.v(Wt(Bi[t.h]+12),{t:.05,g:.055,d:1.2,kind:3,wet:.7})}deco(){for(let t=0;t<9;t++)this.v(Wt([0,4,7,12,16,19,24,28,31][t]),{t:t*.075,g:.05,d:1.3,wet:.7});this.pad([0,7,12],.1,1.8,.03)}buoy(t){this.v(Wt(Gr[t%5]+12*Ne(t/5)),{g:.09,d:.8,kind:1}),this.v(Wt(Gr[t%5]+12*Ne(t/5)+12),{t:.03,g:.04,d:1.1,wet:.7})}tap(t=0){this.v(Wt(t),{g:.06,d:.3,kind:1})}plip(t=.5){this.v(Wt(Gr[Ne(t*9.9)%5]+12*Ne(t*1.99)),{g:.05,d:.5,kind:0,wet:.6}),this.puff(900,.025,.14,0,.8,400)}isle(t,e){let i=Ne(Re(e,0,.999)*8),n=Wt(Bi[i]);t==="palm"?(this.v(n,{g:.09,d:.5,kind:1}),this.v(n*1.5,{t:.09,g:.05,d:.5,kind:1})):t==="snow"?[12,19,24].forEach((s,a)=>this.v(n*kr(2,s/12),{t:a*.09,g:.032,d:1.4,kind:3,wet:.8})):t==="mead"?(this.v(n*2,{g:.045,d:.35,a:.03,kind:4}),this.v(n*3,{t:.15,g:.035,d:.4,a:.03,kind:4}),this.puff(900,.02,.7,0,.5,1600)):t==="mush"?(this.v(n,{g:.08,d:.7}),this.v(n*2,{t:.1,g:.045,d:.7,kind:1})):t==="volc"?(this.v(Wt(-12),{g:.1,d:.5,kind:1}),this.puff(260,.07,.6,0,.5,520,"lowpass"),this.v(n,{t:.08,g:.05,d:.8})):(this.v(n,{g:.06,d:.9}),this.v(n*2,{t:.05,g:.03,d:1.1,kind:3,wet:.7}))}splash(t=1){this.puff(1500,.05*t,.42,0,.5,420)}hush(){this.mode="hush",this.pad([-12,-5,2],0,6,.03)}lampOn(){this.v(Wt(-12),{g:.12,d:2.6,kind:0,wet:.8}),this.puff(200,.06,2.4,0,.5,900,"lowpass");for(let t=0;t<5;t++)this.v(Wt([12,16,19,24,28][t]),{t:.15+t*.16,g:.04,d:2.2,wet:.9})}touch(){this.pad([-12,-5,0,4],0,3.2,.045);for(let t=0;t<8;t++)this.v(Wt(Gr[t%5]+12*Ne(t/5)),{t:t*.07,g:.045,d:1.6,wet:.8});this.horn(.7)}lead(t,e){let i=Bi[t.h];this.v(Wt(i),{g:.14,d:1.8,wet:.6}),this.v(Wt(i+12),{t:.01,g:.045,d:1.4,wet:.8}),this.voice(t,.75,.1),this.splash(.8);let n=Vf[Ne(e/2)%4];e%2===0&&(this.pad([n[0],n[1],n[2]],0,.95,.032),this.v(Wt(n[0]-12),{g:.1,d:.9,kind:1}))}answer(t){let e=Vf[[0,2,3,1,0,2][t%6]];this.pad([e[0],e[1],e[2],e[0]+12],0,1.7,.036),this.v(Wt(e[0]-12),{g:.12,d:1.6});for(let i=0;i<5;i++)this.v(Wt(e[i%3]+12*(1+Ne(i/3))),{t:.08*i,g:.045,d:1.5,wet:.8});this.pon(t%8,.7)}pon(t,e=1){this.v(92,{g:.11*e,d:.5,kind:1,wet:.6}),this.puff(380,.05*e,.9,.02,.4,120,"lowpass");for(let i=0;i<4;i++)this.v(Wt(Bi[t]+12+[0,7,12,16][i]),{t:.1+i*.06,g:.018*e,d:1.2,wet:.9})}song(t){this.mode=t?"song":"calm",t&&(this.lv=6,this.step=0,this.t0=this.tm,this.live&&(this.next=this.c.currentTime+.05),this.pad([-12,-5,0,4],0,2,.03))}beatNow(){return Ne((this.tm-this.t0)/(Gf*3))}paint(t){this.v(Wt(Gr[Ne(t*10)%5]+12*Ne(Ne(t*10)/5)),{g:.045,d:1.1,wet:.7})}arrive(){this.pad([-12,-5,0],0,5,.022)}friend(t,e,i){let n=Bi[t.h],s=(e+1)/i,a=Vf[Ne(e/2)%4];if(this.v(Wt(n),{g:Pt(.12,.075,s),d:Pt(1.6,2.8,s),wet:.7}),this.voice(t,Pt(.7,.42,s),.1),s<.85&&this.splash(.7*(1-s)),e%2===0){let o=s<.4?3:s<.7?2:s<.92?1:0;o&&this.pad(a.slice(0,o),0,1.6,.026),s<.4&&this.v(Wt(a[0]-12),{g:.08,d:.9,kind:1})}}still(){this.mode="hush"}nagi(){this.mode="nagi",this.step=0,this.live&&(this.next=this.c.currentTime+.05)}arc(){for(let t=0;t<8;t++)this.v(Wt(Bi[t%8]+12),{t:t*.085,g:.03,d:.7,kind:3,wet:.7})}fin(t){this.v(Wt(Bi[t]+12),{g:.02,d:.4,wet:.6}),this.puff(1600,.018,.2,0,.5,600)}whale(t=1){this.voc([110,165,147,98],[[330,700],[430,820],[380,760],[300,640]],2.2,{g:.05*t,type:"triangle",trem:3,td:.15,wet:.9}),this.voc([220,330,294,196],[[500,900],[640,1100],[560,980],[460,860]],2.2,{g:.022*t,type:"sine",t:.05,wet:.9})}spout(t=1){this.puff(900,.04*t,1.5,0,.4,2600),[0,4,7,11,12].forEach((e,i)=>this.v(Wt(12+e),{t:.7+i*.12,g:.026*t,d:1.4,kind:3,wet:.9}))}clack(t,e=1){this.v(Wt([19,24,16][t%3]),{g:.04*e,d:.1,kind:1,wet:.3})}giggle(t){for(let e=0;e<4;e++)this.v(Wt(24+t*2-e%2*3),{t:e*.09,g:.024,d:.13,a:.02,kind:4,wet:.4})}turtle(t){let e=t>1?0:12;this.v(Wt(e),{g:.055,d:.5,a:.03,kind:4}),this.v(Wt(e+7),{t:.16,g:.05,d:.7,a:.03,kind:4}),this.puff(700,.03,.3,.05,.6,350)}jelly(t,e,i=1){this.v(Wt(Bi[e]),{g:.032*i,d:1.8,a:.05,wet:.9}),this.v(Wt(Bi[e]+12),{t:.06,g:.016*i,d:2.2,kind:3,wet:.9})}drop(){this.v(Wt(24),{g:.02,d:.5,kind:3,wet:.9}),this.v(Wt(12),{t:.02,g:.028,d:.8,wet:.9})}hum(t,e=1){let i=Bi[t.h];this.v(Wt(i),{g:.042*e,d:1,a:.06,kind:4,wet:.9}),this.v(Wt(i+12),{g:.02*e,d:1.8,kind:3,wet:.9})}dawn(){this.pad([-12,-5,0,4,11],0,6,.034);for(let t=0;t<10;t++)this.v(Wt([0,4,7,11,12,16,19,23,24,28][t]),{t:.3+t*.22,g:.035,d:1.8,wet:.9})}finale(){this.pad([-12,0,4,7,12],0,4,.04);for(let t=0;t<12;t++)this.v(Wt(Gr[t%5]+12*Ne(t/5)),{t:t*.07,g:.045,d:1.6,wet:.8})}tick(t,{speed:e=0,swell:i=0,rough:n=1}){this.tm+=t;let s=this.c;if(!this.live)return;let a=s.currentTime,o=(l,c,h=.3)=>l.setTargetAtTime(c,a,h);for(o(this.sea.g.gain,(.055+.03*i)*n+.02),o(this.sea.b.frequency,300+(60+260*i)*se(1.4,n)),o(this.wash.g.gain,(.003+.0075*e)*se(1,.12+n)),o(this.wash.b.frequency,800+90*e);this.next<a+.16;){let l=this.step++,c=l%6,h=Ne(l/6)%8,u=Vf[h],f=this.next-a,d=this.lv,p=this.mode;if(this.next+=Gf*(p==="calm"?1.18:p==="nagi"?2.05:1),p==="hush")continue;if(p==="nagi"){for(let[v,_]of Sx[h])v===c&&this.v(Wt(_+12),{t:f,g:.03,d:2.4,kind:3,wet:.9});c===0&&h%2===0&&this.pad([u[0],u[1]],f,4.4,.01);continue}let g=p==="song",m=g?1:p==="sail"?.82:.6;if(c===0&&this.v(Wt(u[0]-12),{t:f,g:.06*m,d:1,kind:1,wet:.2}),c===3&&(d>0||p!=="calm")&&this.v(Wt(u[2]-12),{t:f,g:.04*m,d:.7,kind:1,wet:.2}),c===0&&(d>2||g)&&this.pad(u.map(v=>v),f,Gf*5.6,.012*m+(g?.006:0)),(d>0||p!=="calm"?c%3!==0:c===4)&&this.v(Wt(u[c%3]+(c>2?12:0)),{t:f,g:.022*m,d:.5,kind:1,wet:.4}),d>1||p==="calm"&&Ne(l/48)%2===1||g)for(let[v,_,S]of Sx[h])v===c&&(this.v(Wt(_+(d>4&&!g?12:0)),{t:f,g:(g?.062:.036)*m,d:g?.9:1.1,kind:0,wet:.5}),(g||d>3)&&this.v(Wt(_),{t:f,g:(g?.034:.016)*m,d:Gf*S*.95,a:.05,kind:4,wet:.5}),g&&this.v(Wt(_+12),{t:f,g:.018,d:.8,kind:3,wet:.8}));(d>2||g)&&(c===2||c===5)&&this.puff(5200,.01*m,.06,f,.8,4200),g&&(c===0||c===3)&&this.puff(180,.03,.16,f,.5,90,"lowpass")}}};var zn=new Ct,nT=new Ct,JE=new we,um=new Jt,Xc=new Ct,fo=new Ct,Vr=new Ct,fm=r=>((r+jt)%Ae+Ae)%Ae-jt,dm=r=>{r.u.uSub.value=1},Ks=r=>{let t=Pi(r);return t.mats.forEach(dm),t.onMat=dm,t},_m=["fish","otter","whale","turtle","jelly"],Wr=class{constructor(t,e,i,n){this.sea=t,this.g=t.g,this.id=e,this.R=i,this.o=new Se,this.o.visible=!1,t.g.world.scene.add(this.o),this.p=new Ct,this.v=new Ct,this.k=this.kT=0,this.ry=0,this.depth=n,this.st=null,this.top=5.5,this.th=0,this.joy=0,this.see=2}show(t,e){if(this.kT===1&&this.st){this.st=t;return}this.st=t,this.kT=1,this.k=0;let[i,n,s]=t();e?this.p.set(e[0],0,e[1]):this.p.set(i,0,n),this.v.set(0,0,0),this.ry=s}hide(){this.kT=0}get on(){return this.k>.01||this.kT>0}move(t,e){if(this.k=Vt(this.k,this.kT,this.kT?1.1:1.5,t),!this.kT&&this.k<.012)return this.k=0,this.o.visible=!1,!1;this.o.visible=!0,this.joy=Zt(0,this.joy-t);let i=this.g.ship,[n,s,a]=this.st(),o=n-this.p.x,l=s-this.p.z,c=re(o,l),h=se(this.top,c*1.3),u=1-Fe(-t*2.2),f=this.st.moves?i.spd:0,d=-$(i.ry)*f,p=-Nt(i.ry)*f;this.v.x+=((c>.01?o/c*h:0)+d-this.v.x)*u,this.v.z+=((c>.01?l/c*h:0)+p-this.v.z)*u,c>26&&(this.p.x=n,this.p.z=s),this.p.x+=this.v.x*t,this.p.z+=this.v.z*t;for(let v of Xi){let _=this.p.x-v.x,S=this.p.z-v.z,y=re(_,S),b=v.R+this.R+.8;y<b&&(this.p.x+=_/y*(b-y)*se(1,t*6),this.p.z+=S/y*(b-y)*se(1,t*6))}{let v=Nt(i.ry),_=$(i.ry),S=this.p.x-i.x,y=this.p.z-i.z,b=S*v-y*_,M=S*_+y*v,x=1.5+this.R,w=1-(M/(3.6+this.R))**2;if(w>0&&this.solid){let P=x*Math.sqrt(w);if(ui(b)<P){let A=b+(Math.sign(b||1)*P-b)*se(1,t*5);this.p.x=i.x+A*v+M*_,this.p.z=i.z-A*_+M*v}}}let g=re(this.v.x,this.v.z),m=g>1?qe(-this.v.x,-this.v.z):a;return this.ry=fm(this.ry+fm(m-this.ry)*(1-Fe(-t*1.8))),this.sp=g,!0}up(t){let e=this.k;return this.g.water.height(this.p.x,this.p.z,t)-(1-e*e*(3-2*e))*this.depth}greet(){this.sea.met.add(this.id)}},pm=class extends Wr{constructor(t){super(t,"fish",1.6,.9),this.N=40,this.at=1.5,this.arcs=[],this.top=7,this.see=3.2;let e=xs.sea_fish.o,i=new Yt;for(let a in e.attributes)i.setAttribute(a,e.attributes[a]);i.setIndex(e.index);let n=new Float32Array(this.N*3);this.f=[...Array(this.N)].map((a,o)=>{let l=o%8,c=ti[l];return n.set([c.r*1.05+.02,c.g*1.05+.02,c.b*1.05+.02],o*3),{h:l,col:Ne(o/8),a:rt(Ae),r:rt(.5,1.9),y:rt(.18,.62),w:rt(.7,1.1),ph:rt(Ae),t:-1}}),i.setAttribute("aTint",new Vi(n,3));let s=If({tint:!0});dm(s),this.m=new us(i,s,this.N),this.m.frustumCulled=!1,this.m.layers.enable(1),this.m.receiveShadow=!0,this.o.add(this.m)}arc(t,e,i,n,s=1.9,a=null){if(this.arcs.length)return!1;let o={x:t,z:e,ax:i,az:n,R:s,t:0,mv:a,n:0};return this.arcs.push(o),this.g.audio.arc(),!0}tap(t){this.greet();let e=this.g.world.cam.matrixWorld.elements,i=re(e[0],e[2]);return this.arc(t.x,t.z,e[0]/i,e[2]/i,1.7)}tick(t,e){if(!this.move(t,e)){this.arcs.length=0;return}let n=this.g,s=this.arcs[0],a=1.25,o=this.up(e);(this.at-=t)<0&&this.kT&&(this.at=rt(5,7),this.sea.stage?.arc?.(this)),s&&(s.t+=t,s.mv&&(s.x+=s.mv.x*t,s.z+=s.mv.z*t),s.t>a+.75&&this.arcs.shift());for(let l=0;l<this.N;l++){let c=this.f[l];c.a+=t*c.w*(1+this.sp*.12);let h=this.p.x+Nt(c.a)*c.r*1.25,u=this.p.z+$(c.a)*c.r,f=o-c.y+.05*$(e*2+c.ph),d=Re(this.sp/3),p=this.k,g=h,m=f,v=u;if(Vr.set($(c.a)*(1-d)*c.r+$(this.ry)*d*2,.1*$(e*3+c.ph),-Nt(c.a)*(1-d)*c.r+Nt(this.ry)*d*2).normalize(),fo.set(0,1,0),s){let y=s.t-c.col*.115-c.h*.012,b=y/a;if(b>-.35&&b<1.3){let M=s.R+(7-c.h)*.15,x=Re(b)*jt,w=-Nt(x)*M,P=$(x)*M*.98-.28,A=We(-.35,0,b)*(1-We(1,1.3,b)),C=s.x+s.ax*w,N=s.z+s.az*w;g=Pt(h,C,A),v=Pt(u,N,A),m=Pt(f,P,A),b>0&&b<1&&(Vr.set(-s.ax*$(x),-Nt(x),-s.az*$(x)).normalize(),fo.set(-Nt(x)*s.ax,$(x),-Nt(x)*s.az)),b>.06&&!(c.s&1)&&(c.s|=1,l%3===0&&(n.fx.splash(C,N,.3,ti[c.h]),n.water.ripple(C,N,.35,.08)),n.water.paint(C,N,.35,ti[c.h].r*.5,ti[c.h].g*.5,ti[c.h].b*.5,.4)),b>.95&&!(c.s&2)&&(c.s|=2,l%3===0&&(n.fx.splash(C,N,.35,ti[c.h]),n.water.ripple(C,N,.4,-.1),l%6===0&&n.audio.fin(c.h)),n.water.paint(C,N,.4,ti[c.h].r*.5,ti[c.h].g*.5,ti[c.h].b*.5,.5))}}else c.s=0;let _=.3*$(e*13*c.w+c.ph);Xc.crossVectors(fo,Vr).normalize(),fo.crossVectors(Vr,Xc),Vr.addScaledVector(Xc,_).normalize(),Xc.crossVectors(fo,Vr).normalize();let S=(.9+.35*(c.ph/Ae))*(.2+.8*p);um.makeBasis(Xc.multiplyScalar(S),fo.multiplyScalar(S),Vr.multiplyScalar(S)),um.setPosition(g,m,v),this.m.setMatrixAt(l,um)}this.m.instanceMatrix.needsUpdate=!0}},mm=class extends Wr{constructor(t){super(t,"otter",1.3,.8),this.solid=!0,this.see=1.9,this.u=[[-.78,0,1],[.02,-.1,1.08],[.8,.06,.94]].map(([e,i,n],s)=>{let a=new Se,o=Ks("sea_otter");o.scale.setScalar(n),a.position.set(e,0,i),this.o.scale.setScalar(1.28),a.add(o);let l=Ks("sea_clam");return l.position.set(0,.34*n,-.04),a.add(l),this.o.add(a),{g:a,b:o,c:l,i:s,x:e,z:i,cv:0,cy:0,spin:0,s:n}}),this.nt=2,this.who=0}clack(t,e=1){t.cy>.02||(t.cv=2.5*e,this.g.audio.clack(t.i,e))}tap(t){this.greet(),this.joy=2;let e=this.u[0],i=1e9;for(let n of this.u){n.g.getWorldPosition(zn);let s=re(zn.x-t.x,zn.z-t.z);s<i&&(i=s,e=n)}return e.spin=e.spin>0?e.spin:1,this.u.forEach((n,s)=>this.sea.later(.15+s*.16,()=>this.clack(n,1.15))),this.g.audio.giggle(e.i),this.g.water.ripple(this.p.x,this.p.z,.7,-.12),!0}tick(t,e){if(!this.move(t,e))return;let i=this.up(e);this.o.position.set(this.p.x,i,this.p.z),this.o.rotation.y=this.ry,(this.nt-=t)<0&&(this.nt=rt(.32,.4)*(this.who%6===5?5:1),this.clack(this.u[this.who++%3],.75));for(let n of this.u){n.cv-=11*t,n.cy+=n.cv*t,n.cy<0&&(n.cy=0,n.cv=0),n.c.position.y=.33*n.s+n.cy,n.c.rotation.set(.15,$(e+n.i),n.cy*6);let s=$(e*1.5+n.i*1.3);if(n.g.position.y=.035*s,n.b.rotation.set(.05*$(e*1.2+n.i),.07*$(e*.8+n.i*2),.1*s),n.spin>0){n.spin=Zt(0,n.spin-t/1.1);let a=1-n.spin;n.b.rotation.z=a*a*(3-2*a)*Ae,n.c.visible=!0,n.c.position.y+=.55*$(a*jt),a>.5&&!n.sp&&(n.sp=1,n.g.getWorldPosition(zn),this.g.fx.splash(zn.x,zn.z,.6))}else n.sp=0}this.sp>1.5&&rt()<t*7&&this.g.water.paint(this.p.x+$(this.ry)*1.2+rt(-.8,.8),this.p.z+Nt(this.ry)*1.2,.3,0,.05,.08,.5)}},sT="varying vec2 u; uniform float uK; void main(){vec2 q=vec2(u.x*1.72,(u.y+1.)*.86); float r=length(q); float h=(r-1.18)/.42; if(h<-.15||h>1.15)discard; vec3 c=clamp(abs(fract(vec3(0.,.67,.33)+(1.-h)*.80)*6.-3.)-1.,0.,1.); c=mix(vec3(dot(c,vec3(.33))),c,.85); float a=smoothstep(-.15,.12,h)*smoothstep(1.15,.88,h)*smoothstep(-1.,-.45,u.y); gl_FragColor=vec4(c*a*uK,1.);}",gm=class extends Wr{constructor(t){super(t,"whale",1.7,3.2),this.solid=!0,this.see=3.6,this.top=6,this.b=new Se,this.o.add(this.b),this.b.add(Ks("sea_whale")),this.tail=new Se,this.tail.position.set(0,.42,3.15),this.tail.add(Ks("sea_fluke")),this.b.add(this.tail),this.fin=[-1,1].map(e=>{let i=new Se;i.position.set(e*.95,-.28,-.75);let n=Ks("sea_fin");return n.scale.x=e,i.add(n),this.b.add(i),i}),this.o.scale.setScalar(.92),this.ct=2.2,this.dip=0,this.sp0=0,this.vy=this.hy=0,this.bow=new fe(new Cn(2,2),new Le({transparent:!0,depthWrite:!1,side:pi,...Hc,uniforms:{uK:{value:0}},vertexShader:"varying vec2 u; void main(){u=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:sT})),this.bow.renderOrder=9,this.bow.visible=!1,this.bow.layers.enable(1),t.g.world.scene.add(this.bow),this.bk=0,this.bt=0}spout(t=1){this.sp0>0||(this.sp0=1.5,this.g.audio.spout(t),this.bt=5,this.sea.later(.6,()=>this.g.play.crew.forEach((e,i)=>this.sea.later(i*.06,()=>e.cheer(.8)))))}tap(){return this.greet(),this.vy+=1.5,this.g.audio.whale(1),this.joy=2.5,this.spout(1),!0}tick(t,e){let i=this.g;if(!this.move(t,e)){this.bow.visible=!1,this.bk=0;return}this.kT&&(this.ct-=t)<0&&(this.ct=rt(9,12),i.audio.whale(.8),this.spout(.8)),this.vy+=(-this.hy*9-this.vy*1.9)*t,this.hy+=this.vy*t;let n=this.up(e)*.6-.1+this.hy*.35+.1*$(e*.8);this.o.position.set(this.p.x,n,this.p.z),this.o.rotation.y=this.ry,this.b.rotation.set(.05*$(e*.8+1)+.1*this.hy+(1-this.k)*.25,0,.04*$(e*.6));let s=1.4+this.sp*.25;if(this.tail.rotation.x=.3*$(e*s)+.1,this.fin.forEach((o,l)=>{o.rotation.z=(l?-1:1)*(.22+.22*$(e*1.3)+(this.joy>0?.5*$(e*9):0))}),this.sp0>0){this.sp0-=t;let o=zn.set(0,1.1,-.75);this.b.updateWorldMatrix(!0,!1),o.applyMatrix4(this.b.matrixWorld);let l=We(0,.3,this.sp0)*We(1.5,1.2,this.sp0);for(let c=0;c<12;c++){let h=rt(Ae),u=rt(.05,1),f=rt(4.4,6.4)*(.4+.6*l);i.fx.drop(o.x,o.y,o.z,Nt(h)*u+this.v.x,f,$(h)*u+this.v.z,rt(.5,1)),c<5&&i.fx.sp.add(o.x,o.y,o.z,Nt(h)*u*.8+this.v.x,f*.92,$(h)*u*.8+this.v.z,.34,.42,.5,rt(.3,.55),rt(.7,1.2),6.2,.25)}this.bp=[o.x,o.z]}this.bt=Zt(0,this.bt-t),this.bk=Vt(this.bk,this.bt>.8&&this.bt<4.5?1:0,1.6,t);let a=this.bow;if(a.visible=this.bk>.01,a.visible&&this.bp){let o=i.world.cam;a.position.set(this.p.x+(this.bp[0]-this.p.x)*.3,1.95,this.p.z+(this.bp[1]-this.p.z)*.3),a.rotation.set(0,qe(o.position.x-a.position.x,o.position.z-a.position.z),0),a.scale.set(3.4,1.9,1),a.material.uniforms.uK.value=this.bk*(.62-.3*Dt.uNight.value)}if((this.pt=(this.pt||0)-t)<0&&this.k>.5){this.pt=.16;let o=Nt(this.ry),l=$(this.ry),c=rt()<.5?-1:1,h=rt(-1.6,1.8);i.water.paint(this.p.x+c*1.05*o+h*l,this.p.z-c*1.05*l+h*o,.38,0,.05,.08,.42)}}},vm=class extends Wr{constructor(t){super(t,"turtle",1,1.1),this.solid=!0,this.see=2.2;let e=i=>{let n=new Se,s=new Se;n.add(s),s.add(Ks("sea_turtle"));let a=[[-1,-.36,1],[1,-.36,1],[-1,.46,.55],[1,.46,.55]].map(([o,l,c])=>{let h=new Se;h.position.set(o*.4,0,l);let u=Ks("sea_flip");return u.scale.set(o*c,c,c),h.add(u),s.add(h),h});return n.scale.setScalar(i),this.sea.g.world.scene.add(n),n.visible=!1,{g:n,b:s,f:a,s:i,ph:rt(Ae),p:new Ct,ry:0,hy:0,vy:0,sp:0}};this.all=[e(1.18),e(.54),e(.5),e(.52)],this.tr=[]}tap(t){this.greet(),this.joy=2.2;let e=this.all[0],i=1e9;for(let n of this.all){let s=re(n.p.x-t.x,n.p.z-t.z)*(n.s>1?1:.6);s<i&&(i=s,e=n)}return this.g.audio.turtle(e.s),this.all.forEach((n,s)=>this.sea.later(n===e?0:.25+s*.14,()=>{n.vy=n.s>1?1.7:3.2,n.s<1&&(n.sp=1),this.g.fx.splash(n.p.x,n.p.z,n.s*.7)})),!0}tick(t,e){let i=this.move(t,e);for(let o of this.all)o.g.visible=i;if(!i){this.tr.length=0;return}let n=this.up(e),s=this.g.water;if(!this.tr.length)for(let o=0;o<60;o++)this.tr.push([this.p.x+$(this.ry)*o*.06,this.p.z+Nt(this.ry)*o*.06,this.ry]);let a=this.tr[0];re(this.p.x-a[0],this.p.z-a[1])>.06&&(this.tr.unshift([this.p.x,this.p.z,this.ry]),this.tr.length>80&&this.tr.pop()),this.all.forEach((o,l)=>{if(!l)o.p.copy(this.p),o.ry=this.ry;else{let u=this.tr[se(this.tr.length-1,13+l*13)],f=(l%2?1:-1)*.42,d=Nt(u[2]),p=$(u[2]),g=u[0]+f*d,m=u[1]-f*p;re(o.p.x-g,o.p.z-m)>9&&o.p.set(g,0,m),o.p.x=Vt(o.p.x,g,3,t),o.p.z=Vt(o.p.z,m,3,t),o.ry+=fm(u[2]-o.ry)*(1-Fe(-t*3))}o.vy-=7*t,o.hy+=o.vy*t,o.hy<0&&(o.vy<-1.4&&this.g.fx.splash(o.p.x,o.p.z,o.s*.5),o.hy=0,o.vy=0);let c=l?s.height(o.p.x,o.p.z,e)-(n<-.4?-n:0):n;o.g.position.set(o.p.x,c+o.hy+.02*$(e*1.7+o.ph),o.p.z),o.sp=Zt(0,o.sp-t/.8),o.g.rotation.set(0,o.ry,0),o.b.rotation.set(.06*$(e*1.4+o.ph),o.sp?(1-o.sp)*Ae:0,.05*$(e*1.1+o.ph));let h=2.1+se(3,this.sp)*.55+(o.s<1?1.6:0);o.f.forEach((u,f)=>{let d=f%2?1:-1,p=f<2,g=$(e*h+o.ph+(p?0:1.6)),m=p&&this.joy>0&&!l&&f===1?1:0;u.rotation.set(0,d*(p?.2*g-.1:-1+.22*g),m?.9+.35*$(e*11):d*(-.06+.3*g*(p?1:.6)))})}),this.sp>.8&&rt()<t*5&&s.paint(this.p.x+rt(-.6,.6),this.p.z+rt(-.6,.6),.3,0,.05,.06,.35)}},xm=class extends Wr{constructor(t){super(t,"jelly",.4,1.6),this.see=0,this.j=[...Array(12)].map((e,i)=>{let n=Ks("sea_jelly");n.mats.forEach(a=>{a.u.uTintC.value.copy(ti[i%8]),a.u.uTintK.value=.62}),n.visible=!1,t.g.world.scene.add(n);let s=nn(2.6);return s.u.uC.value.copy(ti[i%8]),s.visible=!1,t.g.world.scene.add(s),{g:n,h:s,i,c:ti[i%8],p:new Ct,k:0,ph:rt(Ae),gl:.35,ry:0,up:0,uv:0,s:rt(.8,1.25),new:!0}})}seat(t,e){let i=this.g.ship,n=Nt(i.ry),s=$(i.ry);if(this.sea.stage?.fix){let[a,o]=this.sea.stage.fix(t.i);t.p.set(a,0,o)}else{let a=t.i%2?1:-1,o=a*rt(2.6,7.5),l=e?rt(-13,3):rt(-17,-11);t.p.set(i.x+o*n+l*s,0,i.z-o*s+l*n)}t.k=0}light(t,e=1){t.gl=Zt(t.gl,1.3*e),t.uv=Zt(t.uv,1.5*e),this.g.audio.jelly(t.c,t.i%8,e),this.g.fx.spark(t.p.x,.3+t.up,t.p.z,t.c,8,.9,.17,1.3,.8,.1),this.sea.ring(t.p.x,t.p.z,t.c)}tap(t,e){return this.greet(),this.light(e||this.near(t),1.2),!0}near(t){let e=this.j[0],i=1e9;for(let n of this.j){let s=re(n.p.x-t.x,n.p.z-t.z);s<i&&(i=s,e=n)}return e}show(t){this.kT||this.j.forEach(e=>{this.seat(e,!0)}),this.st=t,this.kT=1}tick(t,e){this.k=Vt(this.k,this.kT,1.5,t);let i=this.kT||this.k>.01,n=this.g.ship,s=this.g.water;if(!i){this.k=0;for(let o of this.j)o.g.visible=o.h.visible=!1;return}let a=n.forward(nT);this.nt=Zt(0,(this.nt||0)-t);for(let o of this.j){let l=o.p.x-n.x,c=o.p.z-n.z,h=l*a.x+c*a.z,u=re(l,c),f=s.sd(o.p.x,o.p.z);this.kT&&!this.sea.stage?.fix&&(h<-9||u>24||f<.9)&&this.seat(o),o.k=Vt(o.k,f<.9?0:this.kT,1.6,t),u<4.4&&o.gl<.5&&!this.nt&&this.kT&&(this.nt=.5,this.light(o,.7)),o.uv+=(-o.up*2.2-o.uv*1.3)*t,o.up=Zt(0,o.up+o.uv*t),o.gl=Vt(o.gl,.34,.55,t);let d=$(e*2.1+o.ph),p=o.s*(.3+.7*o.k),g=s.height(o.p.x,o.p.z,e)-.16+.05*$(e*1.1+o.ph)+o.up*.95-(1-o.k)*1.5;o.p.x+=.12*$(e*.4+o.ph)*t,o.g.visible=o.k>.02,o.g.position.set(o.p.x,g,o.p.z),o.g.scale.set(p*(1+.07*d),p*(1-.1*d),p*(1+.07*d)),o.g.rotation.set(.1*$(e*.9+o.ph),o.ph,.1*Nt(e*.8+o.ph));let m=o.gl*o.k;o.g.emis(o.c,m*.95),o.h.visible=o.k>.05,o.h.position.set(o.p.x,g+.1,o.p.z),o.h.scale.setScalar(1.7+1.3*o.gl),o.h.u.uK.value=m*(.3+.35*Zt(Dt.uNight.value,We(2,3.2,this.g.play.tod))),(o.pt=(o.pt||rt(.3))-t)<0&&o.k>.3&&u<20&&(o.pt=.3,s.paint(o.p.x,o.p.z,.75,o.c.r*.16*m,o.c.g*.16*m,o.c.b*.16*m,0))}}},qf=class{constructor(t){this.g=t,this.met=new Set,this.q=[],this.m=null,this.cur=null,this.stage=null}later(t,e){this.q.push([t,e])}make(){return this.m||!On.done?this.m:this.m={fish:new pm(this),otter:new mm(this),whale:new gm(this),turtle:new vm(this),jelly:new xm(this)}}ring(t,e,i){this.g.play.wring(t,e,i)}order(){let t=_m.slice(0,4),e=this.g.play.voyage;for(let i=0;i<e%4;i++)t.push(t.shift());return[...t,"jelly"]}by(t,e){let i=this.g.ship,n=()=>{let s=Nt(i.ry),a=$(i.ry);return[i.x+t*s+e*a,i.z-t*a+e*s,i.ry]};return n.moves=1,n}at(t,e,i,n=0){let s=Te[t],[a,,o]=Ke(s,e,0,sn(s)+i);return()=>[a,o,s.ry+n]}hideAll(){if(this.m)for(let t in this.m)this.m[t].hide();this.cur=null,this.stage=null}leg(t){let e=this.make();if(!e)return;this.hideAll();let i=this.order()[se(t,4)],n=e[i],s=this.g.ship,a=this.g.water;this.cur=i;let o=h=>{let[u,f]=this.by(h*7,-7)();return a.sd(u,f)},l=o(1)>=o(-1)-.5?1:-1;this.side=l;let c={fish:[4.4,-5],otter:[4.3,-4.6],whale:[6.6,-6.2],turtle:[4.6,-4.4],jelly:[0,0]}[i];this.stage={arc:h=>{let u=Nt(s.ry),f=$(s.ry),d=-7.4;h.arc(s.x+d*f,s.z+d*u,u,-f,2.5,{x:-f*s.spd,z:-u*s.spd}),this.met.add("fish")}},this.later(1.6,()=>{if(this.cur===i){let h=this.by(l*c[0],c[1]),u=this.by(l*(c[0]+4),c[1]-1)();n.show(h,u),i==="fish"&&(n.at=1.7),i==="whale"&&(n.ct=1.5)}})}port(t){let e=this.make();if(!e||!this.cur)return;let i=this.cur,n=e[i],s={fish:[5,1.9,0],otter:[-2.6,3.1,.2],whale:[7,.3,2.35],turtle:[5.3,2,1.2],jelly:[0,0,0]}[i];this.stage={arc:a=>{let[o,l]=this.at(t,4.9,1.8)(),c=Te[t];a.arc(o,l,Nt(c.ry),-$(c.ry),1.1)},fix:i==="jelly"?a=>{let o=[[-4.6,1.6],[-3.5,2.9],[-1.9,2.4],[-.4,3.3],[1.5,2.5],[3,3.4],[4.6,2.3],[6,1.3],[6.4,-.4],[8.4,-1.6],[6.6,3],[-6,-.4]][a],[l,c]=this.at(t,o[0],o[1])();return[l,c]}:null},n.st=this.at(t,...s),i==="jelly"&&n.j.forEach(a=>n.seat(a))}dawn(){let t=this.make();if(!t)return;this.hideAll();let e="light";this.stage={arc:s=>{let[a,o]=this.at(e,5.6,1.2)();s.arc(a,o,1,0,1.6)}};let i={whale:[-9.4,-1.5,-2.1],turtle:[3.6,5,1.2],otter:[-3.4,5.4,.2],fish:[6,2.4,0]},n=.2;for(let s of["whale","fish","otter","turtle"])if(this.met.has(s)){let a=i[s];this.later(n,()=>{t[s].show(this.at(e,...a),this.at(e,a[0]*1.5,a[1]+3)()),s==="whale"&&(t[s].ct=1.4),s==="fish"&&(t[s].at=1.2)}),n+=.7}}home(){let t=this.make();if(!t||!this.met.size)return;this.hideAll();let e=[...this.met].filter(s=>s!=="jelly"&&s!=="whale");if(!e.length)return;let i=e[this.g.play.voyage%e.length],n={fish:[-6.6,2.6,0],otter:[-6.4,2.4,.3],turtle:[6.3,2.4,1]}[i];this.stage={arc:s=>{let[a,o]=this.at("home",-6.4,2.2)();s.arc(a,o,1,0,1)}},this.cur=i,t[i].show(this.at("home",...n),this.at("home",n[0]*1.6,n[1]+4)())}hit(t,e){let i=this.m;if(!i)return null;let n=this.g.play,s=this.g.world.cam,a=this.g.h/(2*Math.tan(s.fov*jt/360)),o=null,l=1,c=(h,u,f,d)=>{let[p,g,m]=n.screen(u),v=re(p-t,g-e)/Zt(30,f*a/u.distanceTo(s.position));m<1&&v<l&&(l=v,o=[h,d])};for(let h in i){let u=i[h];if(!(!u.kT||u.k<.3))if(h==="jelly")for(let f of u.j)f.k>.3&&c(u,zn.copy(f.g.position),.75,f);else if(h==="whale")for(let f of[-1.4,.2,1.8])c(u,zn.set(u.p.x+$(u.ry)*f,.5,u.p.z+Nt(u.ry)*f),1.25);else h==="turtle"?u.all.forEach(f=>c(u,zn.copy(f.g.position),f.s*.95)):c(u,zn.set(u.p.x,.1,u.p.z),u.R+(h==="fish"?.5:.1))}return o}tap(t,e,i){let n=this.g.play.sea(e,i)||t[0].p;t[0].tap(n,t[1])}update(t,e){let i=this.q;this.q=[];for(let a of i)a[0]-=t,a[0]<=0?a[1]():this.q.push(a);let n=Dt.uSee.value,s=0;if(this.m)for(let a in this.m){let o=this.m[a];if(o.tick(t,e),o.k>.02&&o.see&&s<Or)n[s].set(o.p.x,o.p.z,o.see,o.k),s++;else if(a==="jelly"&&o.k>.02)for(let l of o.j)l.k>.1&&s<Or&&re(l.p.x-this.g.ship.x,l.p.z-this.g.ship.z)<12&&(n[s].set(l.p.x,l.p.z,.7,l.k),s++)}for(;s<Or;s++)n[s].w=0}};var bs=new Ct,ws=new Ct,Mx=new Ct,Yi=r=>((r+jt)%Ae+Ae)%Ae-jt,Yf=Te.home,Xf=r=>{let t=r<8?2:r<16?1:0,e=r%8;return new Ct(...Ke(Yf,(e-3.5)*Lf.dx,Lf.y[t],Lf.z[t]-.1))},bx=[[-1.9,5.2],[1.9,5.2],[-3.2,4.2],[3.2,4.2],[-2.2,3.2],[2.2,3.2],[-4.3,3],[4.3,3],[-1.7,1.9],[1.7,1.9]],rT=[0,.6,1.3,1.95,2.5,3],Zf=class{constructor(t){this.g=t,this.st="none",this.q=[],this.idle=0,this.ptr=new Map,this.carried=new Set,this.home=Te.home,this.aboard=Array(Pf).fill(null),this.log={deliv:[],visited:[]},this.voyage=0,this.tod=0,this.camYaw=0,this.ray=new Za,this.nd=new J,this.pl=new Si(new Ct(0,1,0),0),this.goal=null,this.wait=[],this.rg=[];let e=t.world.scene;this.hand=Pi("hand",{cast:!1,refl:!1}),this.hand.visible=!1;{let a=o=>{o.u.uSelf.value=1,o.u.uFogK.value=0};this.hand.mats.forEach(a),this.hand.onMat=a}e.add(this.hand),this.hk=0,this.rings=[...Array(7)].map((a,o)=>{let l=Pi("ring",{cast:!1});return l.visible=!1,e.add(l),l.i=o,l}),this.stars=Li.map((a,o)=>{let l=Xf(o),c=Pi("medal",{cast:!1,refl:!1});return c.position.set(l.x+.3,l.y+.07,l.z+.62),c.rotation.x=-.95,c.scale.setScalar(1.15),c.visible=!1,e.add(c),c}),this.gift=nn(1.6),this.gift.visible=!1,e.add(this.gift);let i=t.cv,n=(a,o)=>i.addEventListener(a,o,{passive:!1}),s=a=>[a.clientX,a.clientY];n("pointerdown",a=>{try{i.setPointerCapture(a.pointerId)}catch{}t.audio.unlock(),this.down(a.pointerId,...s(a))}),n("pointermove",a=>this.move(a.pointerId,...s(a)));for(let a of["pointerup","pointercancel"])n(a,o=>{t.audio.unlock(),this.up(o.pointerId,a==="pointercancel")});for(let a of["touchstart","touchmove","touchend","contextmenu","gesturestart","dblclick"])document.addEventListener(a,o=>o.preventDefault(),{passive:!1})}later(t,e){this.q.push([t,e])}get crew(){return this.aboard.filter(Boolean)}get n(){return this.crew.length}begin(t){let e=this.g,i=e.ship;this.st="home",this.q.length=0,this.log={deliv:[],visited:[]},this.aboard.fill(null),this.left=!1,this.goal=null,this.nAuto=0;for(let a in e.pool)e.pool[a].on=!1,e.pool[a].gT=0;this.quay=Li.map((a,o)=>{let l=e.riderFor(o);return l.on=!0,l.place(null,Xf(o),0,1),l.at="quay",l.lively=1,l.look=null,l.faceCam=1,l}),Li.forEach((a,o)=>this.stars[o].visible=this.carried.has(o)),i.clearBulbs(),i.clearPennants(),i.W=0,i.list=0,i.gk=1,i.cabin.gl(1),i.hull.gl(1),i.still=!0;for(let a in e.world.isl){let o=e.world.isl[a];o.halo.visible=!1,o.m.gl(a==="light"?.3:1),o.got=0}e.world.lamps={},e.world.beamK=0,Dt.uScroll.value.set(0,0),Dt.uSea.value=.42,this.tod=0,e.world.setTod(0),e.audio.mode="calm",e.audio.lv=0;let[n,,s]=Ke(Yf,0,0,sn(Yf));i.ry=-jt/2,i.z=s,i.upT=0,t?(i.x=n,i.spd=0,i.up=0,e.cam.cut("home0"),e.cam.to("home",3.2)):(i.x=n-19,i.up=1,i.spd=5,this.glide={t:0,d:4.6,x0:n-19,x1:n},e.cam.cut("home0"),e.cam.to("home",4.2),this.later(4.4,()=>{this.quay.forEach((a,o)=>a.cheer(rt(.6,1))),e.audio.bellRing(.6)})),this.idle=t?0:-3,t||this.later(3.2,()=>e.sea.home())}freeSlot(){return this.aboard.findIndex(t=>!t)}recount(){let t=this.g.ship;t.W=0,t.list=0,this.aboard.forEach((e,i)=>{e&&(t.W+=e.K.w,t.list+=e.K.w*Gc[i][0])})}board(t,e){let i=this.g,n=i.ship,s=this.freeSlot();if(s<0||t.busy)return!1;this.aboard[s]=t,t.at="ship",t.slot=s,t.gT=0,t.look=null,i.audio.hop();let a=n.slotAnchor(s);return t.hop(n.b,a,n.slotYaw(s),{d:.78,h:2.3,flip:rn()<.22?1:0,cb:()=>{this.recount(),n.bump(a.x,a.z,.55+.45*t.K.w),i.audio.land(t.K,this.n),this.wring(n.x,n.z,t.c);let o=n.local(a,bs);i.fx.spark(o.x,o.y+.2,o.z,t.c,10,1.3,.17,.7,.6),t.faceCam=1.25;for(let l of this.crew)l!==t&&rn()<.35&&l.squash(.35)}}),!0}unboard(t,e,i,n,s){let a=this.g,o=this.aboard.indexOf(t);o>=0&&(this.aboard[o]=null),t.at=n,t.gT=0,a.audio.hop();let l=a.ship,c=l.slotAnchor(Zt(o,0));l.vy+=.5*t.K.w,l.vr+=c.x*t.K.w*.5,this.recount(),t.hop(null,e,i,{d:.85,h:2.4,cb:s})}depart(){if(this.st!=="home"&&this.st!=="port"||this.leaving)return;let t=this.g,e=t.ship;if(!On.done){e.ring(.6),t.audio.bellRing(.5),this.hurry||(this.hurry=!0,On.on.push(()=>{this.hurry=!1,this.later(.2,()=>this.depart())}));return}for(let n of this.ptr.values())n.r?.drag&&(n.r.drag=!1,n.r.lively=1,this.back(n.r),n.r=null);this.leaving=!0,this.idle=0,this.hk=0,e.bellGlow=0,e.ring(1.2),t.audio.bellRing(1),this.crew.forEach((n,s)=>this.later(.1+s*.07,()=>n.cheer(.9)));let i=this.st;this.later(.55,()=>{e.upT=1,t.audio.sailUp()}),this.later(1.3,()=>{t.audio.horn(.8),(i==="home"?this.quay.filter(n=>n.at==="quay"):this.stay||[]).forEach((n,s)=>this.later(s*.05,()=>n.cheer(1)))}),this.later(2,()=>{this.leaving=!1,e.still=!1,this.wait.forEach(s=>{s.at==="wait"&&(s.at="gone")});let n=Zs.filter(s=>!this.log.visited.includes(s));n.length?(this.st="sail",this.goal=this.nearest(n),this.hold=0,this.sailT=0,this.aimT=0,this.mine=void 0,e.spd=.6,t.cam.to("sail",3.4),this.camYaw=e.ry,t.audio.mode="sail",this.layRings(),t.sea.leg(this.log.visited.length)):(t.sea.hideAll(),this.dusk())})}nearest(t){let e=this.g.ship,i=e.forward(bs),n=t[0],s=1e9;for(let a of t){let[o,,l]=Ke(Te[a],0,0,sn(Te[a])),c=o-e.x,h=l-e.z,u=re(c,h),f=(c*i.x+h*i.z)/u,d=u*(1.35-.35*f);d<s&&(s=d,n=a)}return n}layRings(){let t=this.g.ship,e=Te[this.goal],[i,,n]=Ke(e,-8,0,sn(e)+2.5),s=this.rings.length,a=t.x,o=t.z,l=t.ry;for(let c=0,h=0;c<s;){if(l+=Re(this.turnTo(a,o,l,this.steer(a,o,l,i,n)),-.16,.16),a-=$(l)*1,o-=Nt(l)*1,h+=1,h>=7.5+c*3.6){let f=this.rings[c];f.position.set(a,0,o),f.visible=!0,f.got=0,f.sc=0,c++}if(h>90)break}this.rn=0}steer(t,e,i,n,s){let a=qe(-(n-t),-(s-e)),o=re(n-t,s-e),l=null;for(let c of Xi){let h=c.x-t,u=c.z-e,f=re(h,u),d=c.R+3.6;if(f>d+16||f<.1)continue;let p=-$(a),g=-Nt(a),m=h*p+u*g,v=h*g-u*p;if(!(m<-1||m>o+1)&&ui(v)<d){let _=f<=d?jt/2+(d-f)*.12:Math.asin(se(1,d/f)),S=qe(-h,-u),y=S+_,b=S-_,M=ui(Yi(y-a))<ui(Yi(b-a))?y:b;(!l||f<l[1])&&(l=[M,f])}}return l?l[0]:a}turnTo(t,e,i,n,s){let a=Yi(n-i);for(let o of Xi){let l=o.x-t,c=o.z-e,h=re(l,c);if(h>o.R+11)continue;let u=Yi(qe(-l,-c)-i);if(u*a>0&&ui(u)<ui(a))return s?Math.sign(a)*Zt(0,ui(u)-Math.asin(se(1,(o.R+3.8)/h))):a-Math.sign(a)*Ae}return a}sail(t,e){let i=this.g,n=i.ship;this.sailT+=t;let s=Zs.filter(u=>!this.log.visited.includes(u)),a,o=Te[this.goal],l=s.find(u=>{let[f,,d]=Ke(Te[u],0,0,sn(Te[u]));return re(f-n.x,d-n.z)<11.5||re(Te[u].x-n.x,Te[u].z-n.z)<Te[u].R+6.5});{let[u,,f]=Ke(o,-8,0,sn(o)+2.5),d=this.steer(n.x,n.z,n.ry,u,f),p=.92*We(14,32,this.sailT),g=null;this.aim&&this.sailT>.8?(this.aimT+=t,this.hold=Zt(this.hold,this.aimT>.3?2.2:.7),g=this.steer(n.x,n.z,n.ry,this.aim.x,this.aim.z)):(this.aimT=0,(this.hold-=t)>0&&this.mine!==void 0&&(g=this.steer(n.x,n.z,n.ry,n.x-$(this.mine)*30,n.z-Nt(this.mine)*30),this.hold-t<=0&&p<.3&&(this.goal=this.nearest(s)))),this.mine=g??d,a=g===null?d:g+Yi(d-g)*p,this.byHand=g!==null&&p<.5}n.z>92&&(a=0),n.z<-78&&(a=jt),ui(n.x)>52&&(a=n.x>0?jt/2:-jt/2),this.lastWant=a;let c=this.turnTo(n.x,n.z,n.ry,a,this.byHand),h=Re(c*1.6,-.95,.95);n.turn=Vt(n.turn,h,2.6,t),n.ry=Yi(n.ry+n.turn*t),n.spd=Vt(n.spd,5,.8,t),n.x-=$(n.ry)*n.spd*t,n.z-=Nt(n.ry)*n.spd*t;for(let u of Xi){let f=n.x-u.x,d=n.z-u.z,p=re(f,d),g=u.R+3.5;p<g&&(n.x+=f/p*(g-p)*se(1,t*4),n.z+=d/p*(g-p)*se(1,t*4))}for(let u of this.rings)u.visible&&!u.got&&re(u.position.x-n.x,u.position.z-n.z)<2.6&&this.ring(u);l&&this.sailT>3&&this.dock(l)}ring(t){t.got=1,this.g.audio.buoy(this.rn++),this.g.fx.spark(t.position.x,.5,t.position.z,ti[t.i%8],18,2,.2,1,.9),this.g.water.ripple(t.position.x,t.position.z,.7,.16),this.g.water.paint(t.position.x,t.position.z,1.2,1,.8,.5,.3,.35);let e=this.crew;e.length&&e[this.rn%e.length].cheer(1),this.g.ship.ring(.3)}dock(t){let e=this.g,i=e.ship,n=Te[t];this.st="dock",this.isle=t;let[s,,a]=Ke(n,0,0,sn(n)),o=Nt(n.ry),l=-$(n.ry),c=i.forward(new Ct),h=re(s-i.x,a-i.z),u=Zt(9,h*1.1);this.path={t:0,a:[i.x,i.z],b:[s,a],va:[c.x*u,c.z*u],vb:[o*u*.9,l*u*.9],ry0:i.ry,ry1:n.ry-jt/2,L:h,d:Zt(3.6,h/3.2),v0:i.spd},this.rings.forEach(f=>{f.got||=2}),e.cam.to("port",this.path.d+.8),this.setupPort(t),e.sea.port(t),this.later(.4,()=>{e.audio.bellRing(.7),this.crew.forEach((f,d)=>{f.want&&this.later(d*.12,()=>{f.look=new Ct(n.x,1,n.z),f.cheer(1)})})}),i.ring(.8)}docking(t){let e=this.path,i=this.g.ship;e.t+=t;let n=Re(e.t/e.d),s=n*(2-n)*.35+n*n*(3-2*n)*.65,a=s*s,o=a*s,l=(m,v,_,S)=>(2*o-3*a+1)*m+(o-2*a+s)*_+(-2*o+3*a)*v+(o-a)*S,c=l(e.a[0],e.b[0],e.va[0],e.vb[0]),h=l(e.a[1],e.b[1],e.va[1],e.vb[1]),u=c-i.x,f=h-i.z,d=re(u,f)/Zt(t,.001),p=d>.4?qe(-u,-f):e.ry1;p=e.ry1+Yi(p-e.ry1)*(1-We(.72,1,n));let g=Yi(p-i.ry);return i.turn=Vt(i.turn,Re(g*2,-.8,.8),4,t),i.ry=Yi(i.ry+g*(1-Fe(-t*3.5))),i.x=c,i.z=h,i.spd=Vt(i.spd,se(d,6),5,t),n>.45&&(i.upT=0),n>=1?(i.spd=0,i.turn=0,i.still=!0,i.ry=e.ry1,!0):!1}setupPort(t){let e=this.g,i=Te[t],n=this.log.visited,s=Zs.filter(m=>!n.includes(m)&&m!==t),a=this.crew,o=a.filter(m=>m.K.home===t).slice(0,4),l=a.filter(m=>!o.includes(m)).sort((m,v)=>(s.includes(m.K.home)?1:0)-(s.includes(v.K.home)?1:0)||rn()-.5),c=se(2,a.length-1);for(;o.length<c&&l.length;)o.push(l.shift());o.length>=a.length&&o.length>1&&o.pop(),a.forEach(m=>m.want=o.includes(m)),this.off=o;let h=new Set([...a.map(m=>m.i),...this.log.deliv.map(m=>m.i)]),u=Li.filter(m=>!h.has(m.i)).sort((m,v)=>{let _=S=>S.home===t?2:s.includes(S.home)?0:s.length?1:0;return _(m)-_(v)||rn()-.5}),f=Pf-a.length+o.length,d=se(a.length<4?3:2,f,u.length),p=ts(i,0)+Br.len-.72,g=d===3?[-2.3,0,2.3]:[-1.75,1.75];this.wait=u.slice(0,d).map((m,v)=>{let _=e.riderFor(m.i);return _.on=!0,_.place(null,new Ct(...Ke(i,g[v],Br.y,p)),i.ry,1),_.at="wait",_.gT=0,_.look=null,_.faceCam=1,_.lively=1,_.next=rt(.5,1.5),_}),this.stay=[]}openPort(){this.st="port",this.pt=0,this.bw=0,this.pa=0,this.idle=0,this.gave=!1,this.g.audio.mode="calm",this.off.forEach(t=>{t.gT=.5,t.look=null}),this.wait.forEach(t=>t.gT=.3)}land(t){let e=this.g,i=e.ship,n=this.isle,s=Te[n],a=this.stay.length,[o,l]=bx[a%bx.length],c=new Ct(...Ke(s,o,es(s,o,l),l));t.want=!1,this.stay.push(t),this.log.deliv.push({i:t.i,isle:n});let h=i.addBulb(t.K.h);this.unboard(t,c,s.ry,"isle",()=>{if(e.fx.spark(c.x,c.y+.6,c.z,t.c,22,1.8,.2,1,.8),e.audio.voice(t.K,1),t.cheer(1),t.faceCam=1,h>=0){i.onT[h]=.16,e.audio.bulb(t.K);let u=i.local(i.bp[h],bs);e.fx.spark(u.x,u.y,u.z,t.c,8,.8,.15,.8,.2)}this.fin(t)}),this.carried.add(t.i)}fin(t){let e=this.g.climax.pod[this.log.deliv.length%4],i=this.g.ship;if(!e)return;let n=i.forward(bs);e.on=!0,e.c.copy(t.c),e.r=null,e.dep=e.depT=-1.3,e.p.set(i.x-n.x*5-n.z*2.6,-1.3,i.z-n.z*5+n.x*2.6),e.st.set(2.8,0,3),e.jump(2.3,1.3),e.cb=s=>this.g.audio.splash(s?.8:.5)}give(){if(this.gave)return;this.gave=!0;let t=this.g,e=t.ship,i=this.isle,n=Te[i],s=this.log.visited.length;this.log.visited.push(i);let a=se(this.voyage,1),o=new Ct(...Ke(n,0,es(n,0,1)+3.2,1)),l={palm:[0,1.2,0],snow:[0,5.4,-.17],mead:[0,1.6,0],mush:[0,1.4,.5],volc:[0,1.4,-3.4]}[i],c=a?{palm:[0,2.9,2.1],snow:[0,1.4,-3.6],mead:[0,4.7,.6],mush:[0,2,-.2],volc:[0,3.9,3.6]}[i]:l;this.gf={t:0,from:o,to:new Ct(...c),id:i,lv:a,vi:s},this.gift.visible=!0,this.gift.u.uC.value.set(n.c),t.audio.touch&&t.audio.answer(s),t.cam.to("gift",1.8),this.stay.forEach((h,u)=>this.later(u*.1,()=>h.cheer(1)))}giving(t,e){let i=this.gf,n=this.g,s=n.ship;i.t+=t;let a=Re((i.t-.5)/1.5),o=a*a*(3-2*a),l=s.local(i.to,ws);this.gift.position.lerpVectors(i.from,l,o),this.gift.position.y+=3.2*4*o*(1-o)*.5,this.gift.scale.setScalar(1.4+.5*$(e*9)+We(0,.5,i.t)*1.2),rn()<t*40&&n.fx.spark(this.gift.position.x,this.gift.position.y,this.gift.position.z,ii(Te[i.id].c),1,.5,.2,.9,.1),a>=1&&(this.gift.visible=!1,s.setDeco(i.id,i.lv,!0),s.setPennant(i.vi,Te[i.id].c),n.audio.deco(),n.flash(.1),n.fx.spark(l.x,l.y,l.z,ii(Te[i.id].c),46,3.2,.24,1.3,.5),s.vr+=.25,this.crew.forEach((c,h)=>this.later(h*.06,()=>c.cheer(1.1))),n.audio.lv=this.log.visited.length,n.save(),n.world.isl[i.id].got=1,this.gf=null,this.later(1.6,()=>{n.cam.to("port",2),s.bellGlow=1,this.idle=0}))}calm(t,e){let i=this.g,n=i.ship,s=Re(this.n/9),a=e==="home",o=Dt.uCalm.value;this.ck=Vt(this.ck||0,e==="dusk"||e==="sail"?0:(a?.82:.5)*s,1.6,t),o.set(n.x,n.z,2.2+5.5*s,this.ck),e!=="dusk"&&(i.rough=Vt(i.rough??1,1-.65*this.ck,2,t));for(let l of this.rg)l.r+=t*(3+l.r*.1);this.rg=this.rg.filter(l=>l.r<14),Dt.uRing.value.forEach((l,c)=>{let h=this.rg[c];h?(l.set(h.x,h.z,h.r,.8*se(1,h.r*2)*(1-We(8,14,h.r))),Dt.uRingC.value[c].set(h.c.r,h.c.g,h.c.b)):l.w=0})}wring(t,e,i){this.rg.length>5&&this.rg.shift(),this.rg.push({x:t,z:e,r:.2,c:i})}dusk(){let t=this.g,e=t.ship;this.st="dusk",this.dt0=0,t.audio.mode="hush",t.cam.to("dusk",3.2),this.later(4.6,()=>{this.st="climax",this.wait.forEach(i=>{i.at==="gone"&&(i.on=!1)}),this.log.aboard=this.crew;for(let i in t.pool)this.log.aboard.includes(t.pool[i])||(t.pool[i].on=!1);t.climax.start(this.log)})}screen(t,e=bs){return e.copy(t).project(this.g.world.cam),[(e.x*.5+.5)*this.g.w,(-e.y*.5+.5)*this.g.h,e.z]}sea(t,e){this.nd.set(t/this.g.w*2-1,-(e/this.g.h)*2+1),this.ray.setFromCamera(this.nd,this.g.world.cam);let i=this.ray.ray.intersectPlane(this.pl,new Ct);return i&&i.distanceTo(this.ray.ray.origin)<160?i:null}landAt(t,e){this.nd.set(t/this.g.w*2-1,-(e/this.g.h)*2+1),this.ray.setFromCamera(this.nd,this.g.world.cam);let{origin:i,direction:n}=this.ray.ray;for(let s=3;s<70;s+=.3){let a=i.x+n.x*s,o=i.y+n.y*s,l=i.z+n.z*s;if(o<0)return null;for(let c of Xi){let h=a-c.x,u=l-c.z;if(h*h+u*u>121)continue;let f=Nt(c.ry),d=$(c.ry),p=h*f-u*d,g=h*d+u*f,m=ts(c,qe(p,g))-re(p,g);if(!(m<.15)&&o<es(c,p,g)+se(2.4,(m-.15)*1.1))return[c.id,new Ct(a,o,l)]}}return null}aimAt(t,e){let i=this.sea(t,e);if(i)return i;let n=this.ray.ray.direction,s=this.g.ship,a=re(n.x,n.z)||1;return new Ct(s.x+n.x/a*60,0,s.z+n.z/a*60)}hit(t,e){let i=null,n=1e9,s=this.g.world.cam,a=this.g.h/(2*Math.tan(s.fov*jt/360));for(let o in this.g.pool){let l=this.g.pool[o];if(!l.on||l.busy||l.drag||l.at==="gone")continue;ws.copy(l.pos),ws.y+=.55*l.a.s;let c=ws.distanceTo(s.position),h=Zt(30,.72*l.a.s*a/c),[u,f,d]=this.screen(ws);if(d>1)continue;let p=re(u-t,(f-e)*.85);if(p<h){let g=p+c*1.2;g<n&&(n=g,i=l,this.hd=p)}}return i}onShip(t,e,i=1){let n=this.g.ship,s=[[0,.6,-2.4],[0,.6,0],[0,.6,2.2],[0,2.6,.4],[0,3.8,.2]],a=this.g.h/(2*Math.tan(this.g.world.cam.fov*jt/360));return s.some(o=>{let l=n.local(ws.set(...o),new Ct),c=l.distanceTo(this.g.world.cam.position),[h,u,f]=this.screen(l);return f<1&&re(h-t,u-e)<1.5*i*a/c})}down(t,e,i){this.idle=0;let n=this.g,s={x:e,y:i,x0:e,y0:i,t:n.time,r:null,moved:0};this.ptr.set(t,s);let a=this.st;if(a==="climax"){let h=this.hit(e,i);if(h){s.r=h,n.climax.touch(h);return}let u=this.sea(e,i);s.sea=!!u,u&&(s.last=u,n.climax.tap(u));return}let o=this.hit(e,i);{let h=n.ship,u=h.local(Mx.set(0,1.5,-2.72)),f=u.distanceTo(n.world.cam.position),[d,p]=this.screen(u),g=re(d-e,(p-i)*.8),m=Zt(24,.62*n.h/(2*Math.tan(n.world.cam.fov*jt/360))/f);if(g<m&&(!o||g<this.hd*.8)){s.ship=!0,h.ring(.5);return}}{let h=a!=="dusk"&&(!o||o.at!=="ship")?n.sea.hit(e,i):null;if(h&&!(o&&this.hd<24)){s.mate=1,n.sea.tap(h,e,i);return}}if(o){s.r=o,o.sv+=2,a==="sail"&&o.at!=="ship"&&(this.aim=this.aimAt(e,i),this.ptrAim=t);return}if(this.onShip(e,i)){s.ship=!0,(a==="home"||a==="port")&&n.ship.ring(.5);return}a==="sail"&&(this.aim=this.aimAt(e,i),this.ptrAim=t);let l=this.landAt(e,i);if(l){s.land=1,a==="sail"&&Zs.includes(l[0])&&!this.log.visited.includes(l[0])&&(this.goal=l[0],this.hold=0,this.aim=null,this.ptrAim=-1,this.layRings()),n.world.touch(l[0],l[1],n),n.audio.isle(l[0],e/n.w);return}let c=this.sea(e,i);if(c){s.sea=!0,s.last=c,n.water.ripple(c.x,c.z,.5,-.2),n.water.paint(c.x,c.z,.8,.5,.7,.8,.35,.35),n.audio.plip(e/n.w);let h=this.rings.find(u=>u.visible&&!u.got&&re(u.position.x-c.x,u.position.z-c.z)<1.6);h&&(h.sc2=1)}}move(t,e,i){let n=this.ptr.get(t);if(!n)return;this.idle=0;let s=this.g,a=re(e-n.x,i-n.y);n.moved=Zt(n.moved,re(e-n.x0,i-n.y0)),n.x=e,n.y=i;let o=this.st;if(o==="climax"){if(n.sea){let l=this.sea(e,i);if(l&&n.last){let c=l.distanceTo(n.last),h=Re(Ne(c/.4),0,8);if(h){for(let u=1;u<=h;u++)s.climax.drag(bs.copy(n.last).lerp(l,u/h),c);n.last=l,rn()<.35&&s.audio.paint(e/s.w)}}}return}if(n.r&&!n.r.drag&&n.moved>16&&(o==="home"&&(n.r.at==="quay"||n.r.at==="ship")||o==="port"&&(n.r.at==="wait"||n.r.at==="ship"))&&!this.leaving){let l=n.r;if(l.drag=!0,l.from={at:l.at,a:{...l.a}},l.at==="ship"){let c=this.aboard.indexOf(l);this.aboard[c]=null,l.slot0=c,this.recount(),s.ship.vy+=.4}l.gT=.3,l.lively=0,s.audio.step1(l.K)}if(n.r?.drag){this.dragTo(n);return}if(o==="sail"&&(n.moved>16||!(n.ship||n.r||n.mate))&&(this.ptrAim=t,this.aim=this.aimAt(e,i)),n.sea){let l=this.sea(e,i);l&&l.distanceTo(n.last)>.5&&(s.water.ripple(l.x,l.z,.35,-.09),s.water.paint(l.x,l.z,.45,.25,.45,.55,.35),n.last=l)}}dragTo(t){let e=t.r,i=this.g.world.cam,n=this.g.ship;this.nd.set(t.x/this.g.w*2-1,-(t.y/this.g.h)*2+1),this.ray.setFromCamera(this.nd,i);let s=i.getWorldDirection(bs).negate(),a=ws.set(n.x,1.6,n.z),o=new Si().setFromNormalAndCoplanarPoint(s,a),l=this.ray.ray.intersectPlane(o,new Ct);l&&(l.y=Zt(l.y-.5,.25),e.a={o:null,p:l,ry:e.a.ry*0,s:1.06},e.h=null)}up(t,e){let i=this.ptr.get(t);if(!i)return;if(this.ptr.delete(t),this.ptrAim===t){let o=this.aim,l=this.g.ship;o&&this.st==="sail"&&this.aimT<.3&&!e&&(this.mine=Yi(l.ry+Re(Yi(qe(-(o.x-l.x),-(o.z-l.z))-l.ry),-1,1)),this.hold=1.5),this.aim=null,this.ptrAim=-1}let n=i.r,s=this.st,a=this.g;if(s!=="climax"){if(n?.drag){n.drag=!1,n.lively=1;let o=n.from;!e&&this.onShip(i.x,i.y,1.25)&&!this.leaving&&this.freeSlot()>=0?(o.at==="ship"&&(n.at="x"),this.board(n)):o.at==="ship"&&s==="port"&&!e?(n.at="ship",this.land(n)):this.back(n);return}n&&i.moved<40&&!e?this.tap(n):i.ship&&!e&&this.tapShip()}}back(t){if(t.from.at==="ship"&&this.st!=="home"){t.at="x",this.board(t);return}this.st==="home"?(t.at="quay",t.hop(null,Xf(t.i),0,{d:.7,h:1.4,cb:()=>this.g.audio.step1(t.K)})):t.from.at==="wait"&&(t.at="wait",t.hop(null,t.from.a.p,t.from.a.ry,{d:.7,h:1.4}))}tap(t){let e=this.g,i=this.st;if(i==="home"&&!this.leaving){if(t.at==="quay"){this.board(t)||(t.cheer(1),e.audio.voice(t.K,.8),this.nudge());return}if(t.at==="ship"){this.unboard(t,Xf(t.i),0,"quay",()=>{e.audio.step1(t.K)});return}}if(i==="port"&&!this.gf&&!this.leaving){if(t.at==="ship"&&(t.want||this.n>1&&!this.gave)){this.land(t);return}if(t.at==="wait"&&this.board(t))return}t.cheer(1.15),e.audio.voice(t.K,1),e.fx.spark(t.pos.x,t.pos.y+1.1,t.pos.z,t.c,9,1.1,.16,.8,.9)}nudge(){this.g.ship.ring(.8),this.g.audio.bellRing(.5)}tapShip(){let t=this.g.ship;this.st==="home"?this.n>=2?this.depart():(t.ring(1),t.vr+=.3,this.g.audio.bellRing(.5)):this.st==="port"&&!this.gf&&!this.leaving?this.gave?this.depart():(t.ring(1),this.g.audio.bellRing(.6),this.off.some(e=>e.at==="ship"&&e.want)||this.give()):(t.ring(1.2),this.g.audio.bellRing(.8),this.crew.forEach((e,i)=>this.later(i*.05,()=>e.cheer(.7))))}point(t,e){this.hT=e?t:null}update(t,e){let i=this.g,n=i.ship,s=i.world;if(this.st==="none"||this.st==="view")return;let a=this.q;this.q=[];for(let h of a)h[0]-=t,h[0]<=0?h[1]():this.q.push(h);this.ptr.size||(this.idle+=t);let o=this.st,l=null;if(o==="home"){if(this.glide){let u=this.glide;u.t+=t;let f=Re(u.t/u.d),d=1-(1-f)**2.4,p=Pt(u.x0,u.x1,d);n.spd=Vt(n.spd,(p-n.x)/Zt(t,.001),6,t),n.x=p,f>.35&&(n.upT=0),f>=1&&(this.glide=null,n.spd=0)}let h=this.n;if(n.bellGlow=Vt(n.bellGlow,h>=4&&!this.leaving?1:0,3,t),this.leaving||this.glide||(n.upT=0),i.audio.lv=0,!this.leaving){if(h>=Pf&&!this.crew.some(u=>u.busy)?(this.fullT=(this.fullT||0)+t)>2.2&&(this.fullT=0,this.depart()):this.fullT=0,this.idle>9&&h<8&&!this.glide&&(this.nAuto=(this.nAuto||0)-t,this.nAuto<0)){this.nAuto=2.6;let u=this.quay.filter(f=>f.at==="quay"&&!f.busy);u.length&&this.board(uo(u))}this.idle>9&&h>=8&&this.idle>13&&this.depart(),this.idle>4.5&&this.idle<9&&h<4&&!this.glide?l=this.quay.filter(u=>u.at==="quay")[(h*5+11)%Zt(1,24-h)]?.pos:h>=4&&this.idle>5&&this.idle<12&&(l=n.local(ws.set(0,1.45,-2.72),new Ct))}}if(o==="climax"&&i.climax.free&&!i.climax.end&&!i.climax.touched&&this.idle>3&&this.idle<12&&(l=Mx.set(n.x+3.2,0,n.z-6.5)),o==="sail"&&this.sail(t,e),o==="dock"&&this.docking(t)&&this.openPort(),o==="port"){this.pt+=t;for(let h of this.off)h.at==="ship"&&h.want&&!h.busy&&(h.nj=(h.nj||rt(1))-t)<0&&(h.nj=rt(.9,1.5),h.cheer(.9));for(let h of this.wait)h.at==="wait"&&!h.busy&&(h.nj=(h.nj||rt(1))-t)<0&&(h.nj=rt(1.2,2),h.cheer(.7));if(this.gf)this.giving(t,e);else if(this.gave)!this.leaving&&n.bellGlow>.5&&(this.idle>1.8&&(l=n.local(ws.set(0,1.45,-2.72),new Ct)),this.bw+=t,(this.idle>4.2||this.bw>15&&!this.ptr.size)&&this.depart());else{let h=[...this.off.filter(d=>d.at==="ship"&&d.want),...this.wait.filter(d=>d.at==="wait")],u=[...this.stay,...this.crew].some(d=>d.busy),f=this.idle<=5.5&&this.pt>24&&!this.ptr.size;if((this.idle>5.5||f)&&(this.pa=(this.pa||0)-t)<0&&!u){this.pa=f?3.5:1.5;let d=h[0];d&&(d.at==="ship"?this.land(d):this.board(d)||(d.at="isle"))}this.idle>2.6&&h[0]&&this.idle<5.5&&(l=h[0].pos),!h.length&&!u&&this.pt>2&&!this.ptr.size?(this.gw=(this.gw||0)+t)>.8&&(this.gw=0,this.give()):this.gw=0}}if(o==="dusk"){this.dt0+=t,n.spd=Vt(n.spd,4.2,1,t);let h=Yi(0-n.ry);n.turn=Vt(n.turn,Re(h,-.5,.5),2,t),n.ry=Yi(n.ry+n.turn*t),n.x-=$(n.ry)*n.spd*t,n.z-=Nt(n.ry)*n.spd*t,this.tod=Vt(this.tod,4,1.1,t),s.setTod(this.tod),Dt.uSea.value=Vt(Dt.uSea.value,2.1,.6,t),i.rough=Vt(i.rough??1,1.35,.7,t),n.rock=Vt(n.rock,1,.6,t)}if(o!=="climax"&&this.calm(t,o),o==="home"||o==="sail"||o==="dock"||o==="port"){let h=this.log.visited.length,u=rT[se(5,h)]+(o==="sail"||o==="dock"?.3:0);this.tod=Vt(this.tod,u,.35,t),s.setTod(this.tod),Dt.uSea.value=Vt(Dt.uSea.value,o==="sail"?1:.5,.8,t);{let f=o==="home"?Yf:o==="port"||o==="dock"?Te[this.isle]:null,d=f?.42:0;s.focus.set(Vt(s.focus.x,f?Pt(n.x,f.x,d):n.x,3,t),0,Vt(s.focus.z,f?Pt(n.z,f.z,d):n.z,3,t)),s.shR=16}for(let f of this.log.visited)s.isl[f].got}if(o!=="climax"){for(let h of i.climax.pod)h.on&&(h.update(t,e,n,i.fx,i.water,0),o!=="port"&&o!=="sail"&&o!=="dock"&&!h.leap&&(h.on=!1));s.gc.x=Vt(s.gc.x,n.x,.8,t),s.gc.z=Vt(s.gc.z,n.z-(o==="home"?9:o==="port"||o==="dock"?6:0),.8,t)}if(o==="sail"&&(this.finT=(this.finT||6)-t,this.finT<0&&this.log.deliv.length)){this.finT=rt(4,7);let h=this.log.deliv,u=h.length,f=se(4,u);for(let d=0;d<f;d++){let p=i.climax.pod[d],g=d%2?1:-1;if(p.on=!0,p.c.copy(ti[Li[h[u-1-d].i].h]),p.r=null,p.depT=-1.35,p.st.set(g*(3.2+d*.5),0,2.2+d*.8),!p.leap){let m=Nt(n.ry),v=$(n.ry);p.p.set(n.x+p.st.x*m+5*v,-1.35,n.z-p.st.x*v+5*m),p.dep=-1.35,this.later(.3+d*.35,()=>p.jump(rt(2.1,2.6),1.2))}}}this.camYaw+=Yi(n.ry-this.camYaw)*(1-Fe(-t*1.3));for(let h of this.rings)h.visible&&(h.sc=Vt(h.sc,h.got?0:1,h.got?5:3,t),h.scale.setScalar(Zt(.001,h.sc*(1+.3*(h.sc2||0)))),h.sc2&&(h.sc2=Zt(0,h.sc2-t*2)),h.position.y=i.water.height(h.position.x,h.position.z,e)+.06,h.rotation.set(.12*$(e*1.6+h.i),e*.3+h.i,.12*Nt(e*1.4+h.i)),h.got&&h.sc<.02&&(h.visible=!1));for(let h of this.stars)h.visible&&(h.rotation.z=.08*$(e*1.4+h.position.x));i.fade&&o!=="climax"&&(i.fade=Zt(0,i.fade-t*.8)),this.hk=Vt(this.hk,l?1:0,l?4:8,t);let c=this.hand;if(c.visible=this.hk>.03,c.visible){l&&(this.hp||=new Ct).copy(l);let h=i.world.cam,u=h.position.distanceTo(this.hp),f=u*.055,d=Zt(0,$(e*4.2))**2;c.quaternion.copy(h.quaternion),bs.set(.35+.25*d,.62+.55*d,1.6).multiplyScalar(f).applyQuaternion(h.quaternion),c.position.copy(this.hp).add(bs),c.position.y+=.5,c.scale.setScalar(f*this.hk)}}data(){return{v:this.voyage,c:[...this.carried],m:[...this.g.sea.met]}}restore(t){this.voyage=t.v|0,(t.c||[]).forEach(e=>{Li[e]&&this.carried.add(e)}),(t.m||[]).forEach(e=>{_m.includes(e)&&this.g.sea.met.add(e)}),this.voyage>0&&Zs.forEach(e=>this.g.ship.setDeco(e,0,!0,!0)),this.voyage>1&&Zs.forEach(e=>this.g.ship.setDeco(e,1,!0,!0))}finish(){this.voyage++,this.g.save()}again(){this.begin(!1)}state(){return{st:this.st,voyage:this.voyage,aboard:this.crew.map(t=>t.K.n),deliv:this.log.deliv.length,visited:this.log.visited.slice(),carried:this.carried.size,isle:this.isle,goal:this.goal,W:+this.g.ship.W.toFixed(1),y:+this.g.ship.y.toFixed(3),cl:this.g.climax.on?+this.g.climax.t.toFixed(1):-1}}};var Zi=(r,t,e,i,n,s,a,o,l=r.ship.ry)=>{let c=r.ship,h=Nt(l),u=$(l);return[c.x+t*h+i*u,e,c.z-t*u+i*h,c.x+n*h+a*u,s,c.z-n*u+a*h,o]},qr=(r,t,e,i,n,s,a,o)=>{let l=Te[r],c=sn(l),h=Ke(l,t,e,c+i),u=Ke(l,n,s,c+a);return[...h,...u,o]},ym={home0:r=>qr("home",-7,11,22,0,5,-12,44),home:r=>{let t=r.play&&r.play.voyage>0?1:0;return qr("home",.3,7.9+1*t,14.6+.2*t,.1,2.55+.25*t,-2,34.5)},sail:r=>Zi(r,2.2,6.2,12.5,.3,1.5,-5,46,r.play.camYaw),port:r=>qr(r.play.isle||"palm",3.5,6,12.7,.45,1.75,-2.2,38.5),gift:r=>qr(r.play.isle||"palm",2.6,3.9,10.2,0,2.5,-.6,42),dusk:r=>Zi(r,4.5,3,11,1.5,13.5,-14,46),cSky:r=>Zi(r,4.5,2.4,10.5,1.5,16,-10,46),cHush:r=>Zi(r,4.5,2.4,10.5,.4,3.4,-10,44),cFar:r=>Zi(r,2.6,1.9,11.5,0,4.6,-20,42),cSide:r=>Zi(r,10.2,2.2,-5.4,.2,2.4,.1,47),cBack:r=>Zi(r,-2.2,3,-12.5,0,5,12,50),cRun:r=>Zi(r,10.8,2.5,-4.2,.3,2.5,-.2,46),cSide2:r=>Zi(r,-10,1.7,-5,-.3,2.6,.3,46),cHigh:r=>Zi(r,6.8,8.6,12.5,0,.6,-5.5,44),cNagi:r=>Zi(r,-5,2.3,-17.5,.2,4,8,47,0),cNagi2:r=>Zi(r,-3.6,8.2,-14.5,.2,.9,3,47,0),cLow:r=>Zi(r,11.4,1.9,-6.6,.1,2.6,.3,47,0),cPier:r=>{let t=We(0,6.2,r.climax.et||0),e=Zi(r,9.5,3,9.5,-.5,3,-5,47,0),i=qr("light",4.2,4.4,16.5,.4,3.6,-5,46);return e.map((n,s)=>n+(i[s]-n)*t)},cDawn:r=>qr("light",-3.4,5.6,18.5,.6,4.4,-7,47),cUp:r=>qr("light",-3.4,8,20,0,24,-12,50)};var wx=["far","sea","palm","snow","mead","mush","volc","light"],Tx=/[#&]dbg/.test(location.hash),Sm="n12-fune",Mm=class{constructor(t,e){this.c=t,this.g=e,this.p=new Ct,this.l=new Ct,this.f=40,this.t=this.d=1,this.sway=1,this.n="home",this.cut("home")}ev(t){return ym[t](this.g)}cut(t){this.n=t,this.t=this.d=1,this.fr=null;let e=this.ev(t);this.p.set(e[0],e[1],e[2]),this.l.set(e[3],e[4],e[5]),this.f=e[6]}to(t,e=2){if(t===this.n)return;let i=this.g.ship;this.fr=[this.p.x-i.x,this.p.y,this.p.z-i.z,this.l.x-i.x,this.l.y,this.l.z-i.z,this.f],this.n=t,this.t=0,this.d=e}tick(t,e,i){this.t=se(this.d,this.t+t);let n=this.t/this.d,s=n*n*n*(n*(n*6-15)+10),a=this.ev(this.n),o=this.g.ship,l=this.fr;if(l&&s<1){{let f=l[0],d=l[2],p=a[0]-o.x,g=a[2]-o.z,m=qe(f,d),v=(qe(p,g)-m+jt*3)%Ae-jt,_=re(f,d),S=re(p,g),y=m+v*s,b=Pt(_,S,s)+ui(v)*1.1*$(s*jt);this.p.set(o.x+$(y)*b,Pt(l[1],a[1],s),o.z+Nt(y)*b)}this.l.set(Pt(l[3]+o.x,a[3],s),Pt(l[4],a[4],s),Pt(l[5]+o.z,a[5],s));{let f=$(s*jt)*.62*se(1,ui(this.p.x-this.l.x)+ui(this.p.z-this.l.z));this.l.x+=(o.x-this.l.x)*f,this.l.z+=(o.z-this.l.z)*f,this.l.y+=(2.6-this.l.y)*f*.5}this.f=Pt(l[6],a[6],s)}else this.p.set(a[0],a[1],a[2]),this.l.set(a[3],a[4],a[5]),this.f=a[6];let c=this.c;c.position.copy(this.p),c.position.x+=.07*$(e*.31),c.position.y=Zt(.5,c.position.y+.05*$(e*.43));let h=this.f*jt/180,u=1.4;c.fov=(i<u?2*Math.atan(Math.tan(h/2)*u/i):h)*180/jt,c.aspect=i,c.lookAt(this.l),c.updateProjectionMatrix(),c.updateMatrixWorld()}},bm=class{constructor(){ex("harbor");let t=this.cv=document.getElementById("c"),e=this.r=new Oc({canvas:t,antialias:!1,powerPreference:"high-performance",alpha:!1,stencil:!1});e.shadowMap.enabled=!0,e.shadowMap.type=Ws,e.toneMapping=Qi,e.outputColorSpace=Ds,e.info.autoReset=!1,this.time=0,this.fl=0,this.voyage=0,this.pool={},this.world=new Df(e);let i=this.world.scene;this.water=new Nf(e),i.add(this.water.mesh),this.fx=new Of(i),this.post=new Uf(e),this.audio=new Wf,this.ship=new Bf(i,this.water,this.fx),this.climax=new Hf(this),this.sea=new qf(this),this.play=new Zf(this),this.cam=new Mm(this.world.cam,this),this.q=se(devicePixelRatio||1,2),this.qs=se(this.q,1.6),this.resize(),addEventListener("resize",()=>this.resize()),addEventListener("orientationchange",()=>setTimeout(()=>this.resize(),250)),document.addEventListener("visibilitychange",()=>{this.last=0,document.hidden?this.audio.c&&this.audio.c.suspend&&this.audio.c.suspend():this.audio.c&&this.audio.unlock()}),t.addEventListener("webglcontextlost",n=>{n.preventDefault(),setTimeout(()=>location.reload(),300)}),this.ft=16,this.fn=0,this.load(),this.play.begin(!0)}riderFor(t,e=0){let i=t+"/"+e;return this.pool[i]||=new qc(t,this.world.scene)}save(){try{localStorage.setItem(Sm,JSON.stringify(this.play.data()))}catch{}}load(){if(/[?&#]reset/.test(location.href)){try{localStorage.removeItem(Sm)}catch{}return}if(!Tx)try{let t=JSON.parse(localStorage.getItem(Sm)||"null");t&&this.play.restore(t)}catch{}}flash(t){this.fl=t}resize(){let t=innerWidth,e=innerHeight;this.w=t,this.h=e,this.r.setPixelRatio(this.qs),this.r.setSize(t,e,!1);let i=Zt(2,Ne(t*this.qs)),n=Zt(2,Ne(e*this.qs));this.post.size(i,n),this.water.size(i,n)}update(t){let e=this.time+=t,i=this.world,n=this.ship;Dt.uTime.value=e,this.play.update(t,e),this.climax.update(t),n.update(t,e),this.cam.tick(t,e,this.w/this.h);for(let s in this.pool)this.pool[s].update(t,e,this.world.cam);this.water.mesh.position.set(n.x,0,n.z),this.water.mesh.material.uniforms.uShip.value.set(n.x,n.z,Nt(n.ry),$(n.ry)),this.water.mesh.material.uniforms.uTop.value=n.y,this.water.tick(t),this.sea.update(t,e),i.update(t,e,i.cam),this.fx.tick(t),this.fl*=Fe(-t*3),this.audio.tick(t,{speed:n.spd,swell:.5+.5*$(e*.6),rough:this.rough??1})}render(){let t=this.post.fin.uniforms,e=this.world.cam;t.flash.value=this.fl+(this.fade||0)*1.6,t.time.value=this.time%10,this.fx.px(this.h*this.qs/Math.tan(e.fov*jt/360)*.5),this.r.info.reset(),this.water.reflect(this.world.scene,e),this.post.render(this.world.scene,e)}frame(t){this.last||(this.last=t);let e=t-this.last;this.last=t;let i=se(e/1e3,.05);if(i>0&&(this.update(i),this.render()),e>0&&e<250&&(this.ft+=(e-this.ft)*.05,++this.fn>90)){let n=this.ft>21?this.qs*.86:this.ft<17.4&&this.fn>420?this.qs*1.08:this.qs,s=Re(n,.7,se(this.q,1.75));ui(s-this.qs)>.03&&(this.qs=s,this.resize()),(this.ft>21||this.fn>420)&&(this.fn=0)}}},vn,aT=()=>{vn=new bm;let r=document.getElementById("p");if(r&&(r.className="o",setTimeout(()=>r.remove(),1200)),window.__game={state:()=>({t:+vn.time.toFixed(2),...vn.play.state(),cam:vn.cam.n,q:+vn.qs.toFixed(2),draws:vn.r.info.render.calls,tris:vn.r.info.render.triangles})},Tx){window.__g=vn,window.__THREE=qi,window.__H={isleH:es,G:Dt,KINDS:Li,ISLES:Xi,byId:Te,POSES:ym,GEO:xs,toy:Pi,V3:Ct,Rider:qc},window.__step=(e,i=1/30)=>{for(let n=0;n<Math.round(e/i);n++)vn.update(i);return vn.render(),window.__game.state()},vn.render(),im(wx),window.__load=On;return}im(wx);let t=e=>{requestAnimationFrame(t),vn.frame(e)};requestAnimationFrame(t)};requestAnimationFrame(()=>setTimeout(aT,30));})();
