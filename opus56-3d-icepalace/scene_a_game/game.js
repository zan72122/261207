(()=>{var Qg=Object.defineProperty;var tv=(s,t)=>{for(var e in t)Qg(s,e,{get:t[e],enumerable:!0})};var fp=Uint8Array.fromBase64||(()=>{for(var s=new Uint8Array(128),t=0;t<64;t++)s[t<26?t+65:t<52?t+71:t<62?t-4:t*4-205]=t;return e=>{for(var n=e.length,i=new Uint8Array((n-(e[n-1]=="=")-(e[n-2]=="="))*3/4|0),r=0,a=0;r<n;){var o=s[e.charCodeAt(r++)],c=s[e.charCodeAt(r++)],l=s[e.charCodeAt(r++)],h=s[e.charCodeAt(r++)];i[a++]=o<<2|c>>4,i[a++]=c<<4|l>>2,i[a++]=l<<6|h}return i}})();var ri={};tv(ri,{ACESFilmicToneMapping:()=>Iu,AddEquation:()=>Ni,AddOperation:()=>yd,AdditiveAnimationBlendMode:()=>Gu,AdditiveBlending:()=>wu,AgXToneMapping:()=>Nu,AlphaFormat:()=>ku,AlwaysCompare:()=>ju,AlwaysDepth:()=>$s,AlwaysStencilFunc:()=>Ed,AmbientLight:()=>fl,AnimationAction:()=>Sl,AnimationClip:()=>Ts,AnimationLoader:()=>Bh,AnimationMixer:()=>Jh,AnimationObjectGroup:()=>Zh,AnimationUtils:()=>Oh,ArcCurve:()=>Lo,ArrayCamera:()=>_l,ArrowHelper:()=>_u,AttachedBindMode:()=>vh,Audio:()=>Al,AudioAnalyser:()=>Yh,AudioContext:()=>Ma,AudioListener:()=>Xh,AudioLoader:()=>Wh,AxesHelper:()=>yu,BackSide:()=>Tn,BasicDepthPacking:()=>wd,BasicShadowMap:()=>Fm,BatchedMesh:()=>bo,BezierInterpolant:()=>al,Bone:()=>ys,BooleanKeyframeTrack:()=>Ii,Box2:()=>bl,Box3:()=>on,Box3Helper:()=>vu,BoxGeometry:()=>Ms,BoxHelper:()=>gu,BufferAttribute:()=>se,BufferGeometry:()=>ae,BufferGeometryLoader:()=>xl,ByteType:()=>Uu,Cache:()=>di,Camera:()=>Ki,CameraHelper:()=>mu,CanvasTexture:()=>Dh,CapsuleGeometry:()=>Co,CatmullRomCurve3:()=>No,CineonToneMapping:()=>Pu,CircleGeometry:()=>Ro,ClampToEdgeWrapping:()=>Dn,Clock:()=>iu,Color:()=>Bt,ColorKeyframeTrack:()=>va,ColorManagement:()=>ye,Compatibility:()=>S0,CompressedArrayTexture:()=>Lh,CompressedCubeTexture:()=>Nh,CompressedTexture:()=>nr,CompressedTextureLoader:()=>zh,ConeGeometry:()=>sa,ConstantAlphaFactor:()=>vd,ConstantColorFactor:()=>md,Controls:()=>Mu,CubeCamera:()=>lr,CubeDepthTexture:()=>ea,CubeReflectionMapping:()=>ii,CubeRefractionMapping:()=>Di,CubeTexture:()=>As,CubeTextureLoader:()=>kh,CubicBezierCurve:()=>ra,CubicBezierCurve3:()=>Do,CubicInterpolant:()=>sl,CullFaceBack:()=>bu,CullFaceFront:()=>id,CullFaceFrontBack:()=>Dm,CullFaceNone:()=>nd,Curve:()=>Vn,CurvePath:()=>Uo,CustomBlending:()=>wl,CustomToneMapping:()=>Lu,CylinderGeometry:()=>ia,Cylindrical:()=>ru,Data3DTexture:()=>mi,DataArrayTexture:()=>Js,DataTexture:()=>Xe,DataTextureLoader:()=>Vh,DataUtils:()=>ts,DecrementStencilOp:()=>t0,DecrementWrapStencilOp:()=>n0,DefaultLoadingManager:()=>kd,DepthFormat:()=>pi,DepthStencilFormat:()=>xi,DepthTexture:()=>ei,DetachedBindMode:()=>Ad,DirectionalLight:()=>ul,DirectionalLightHelper:()=>pu,DiscreteInterpolant:()=>rl,DodecahedronGeometry:()=>Po,DoubleSide:()=>Ze,DstAlphaFactor:()=>hd,DstColorFactor:()=>fd,DynamicCopyUsage:()=>v0,DynamicDrawUsage:()=>u0,DynamicReadUsage:()=>p0,EdgesGeometry:()=>Io,EllipseCurve:()=>ir,EqualCompare:()=>Pd,EqualDepth:()=>fo,EqualStencilFunc:()=>a0,EquirectangularReflectionMapping:()=>ur,EquirectangularRefractionMapping:()=>fr,Euler:()=>kn,EventDispatcher:()=>zn,ExternalTexture:()=>na,ExtrudeGeometry:()=>ko,FileLoader:()=>ni,Float16BufferAttribute:()=>Eh,Float32BufferAttribute:()=>Gt,FloatType:()=>ln,Fog:()=>yo,FogExp2:()=>_o,FramebufferTexture:()=>Ih,FrontSide:()=>Xn,Frustum:()=>Ri,FrustumArray:()=>Qr,GLBufferAttribute:()=>eu,GLSL1:()=>_0,GLSL3:()=>Ps,GreaterCompare:()=>Id,GreaterDepth:()=>mo,GreaterEqualCompare:()=>Hu,GreaterEqualDepth:()=>po,GreaterEqualStencilFunc:()=>h0,GreaterStencilFunc:()=>l0,GridHelper:()=>fu,Group:()=>fn,HTMLTexture:()=>Fh,HalfFloatType:()=>sn,HemisphereLight:()=>ll,HemisphereLightHelper:()=>uu,IcosahedronGeometry:()=>Vo,ImageBitmapLoader:()=>jh,ImageLoader:()=>Es,ImageUtils:()=>xo,IncrementStencilOp:()=>Qm,IncrementWrapStencilOp:()=>e0,InstancedBufferAttribute:()=>Yi,InstancedBufferGeometry:()=>gl,InstancedInterleavedBuffer:()=>vl,InstancedMesh:()=>So,Int16BufferAttribute:()=>wh,Int32BufferAttribute:()=>Th,Int8BufferAttribute:()=>Mh,IntType:()=>Pl,InterleavedBuffer:()=>tr,InterleavedBufferAttribute:()=>xs,Interpolant:()=>Ji,InterpolateBezier:()=>xh,InterpolateDiscrete:()=>jr,InterpolateLinear:()=>vo,InterpolateSmooth:()=>ro,InterpolationSamplingMode:()=>M0,InterpolationSamplingType:()=>A0,InvertStencilOp:()=>i0,KeepStencilOp:()=>ao,KeyframeTrack:()=>Fn,LOD:()=>Mo,LatheGeometry:()=>Go,Layers:()=>Ks,LessCompare:()=>Rd,LessDepth:()=>uo,LessEqualCompare:()=>Ua,LessEqualDepth:()=>Ys,LessEqualStencilFunc:()=>o0,LessStencilFunc:()=>r0,Light:()=>vi,LightProbe:()=>pl,LightShadow:()=>or,Line:()=>gi,Line3:()=>ou,LineBasicMaterial:()=>dn,LineCurve:()=>aa,LineCurve3:()=>Fo,LineDashedMaterial:()=>il,LineLoop:()=>wo,LineSegments:()=>qn,LinearFilter:()=>Ae,LinearInterpolant:()=>ga,LinearMipMapLinearFilter:()=>km,LinearMipMapNearestFilter:()=>zm,LinearMipmapLinearFilter:()=>Yn,LinearMipmapNearestFilter:()=>Fu,LinearSRGBColorSpace:()=>ps,LinearToneMapping:()=>Cu,LinearTransfer:()=>qr,Loader:()=>gn,LoaderUtils:()=>Aa,LoadingManager:()=>_a,LoopOnce:()=>Md,LoopPingPong:()=>bd,LoopRepeat:()=>Sd,MOUSE:()=>Lm,Material:()=>nn,MaterialBlending:()=>Um,MaterialLoader:()=>ml,MathUtils:()=>L0,Matrix2:()=>au,Matrix3:()=>he,Matrix4:()=>Yt,MaxEquation:()=>ld,Mesh:()=>ve,MeshBasicMaterial:()=>Ci,MeshDepthMaterial:()=>pa,MeshDistanceMaterial:()=>ma,MeshLambertMaterial:()=>el,MeshMatcapMaterial:()=>nl,MeshNormalMaterial:()=>tl,MeshPhongMaterial:()=>Ko,MeshPhysicalMaterial:()=>Jo,MeshStandardMaterial:()=>da,MeshToonMaterial:()=>Qo,MinEquation:()=>od,MirroredRepeatWrapping:()=>Hr,MixOperation:()=>_d,MultiplyBlending:()=>Eu,MultiplyOperation:()=>Ea,NearestFilter:()=>Re,NearestMipMapLinearFilter:()=>Bm,NearestMipMapNearestFilter:()=>Om,NearestMipmapLinearFilter:()=>Rl,NearestMipmapNearestFilter:()=>Ca,NeutralToneMapping:()=>Du,NeverCompare:()=>Cd,NeverDepth:()=>ho,NeverStencilFunc:()=>s0,NoBlending:()=>Cs,NoColorSpace:()=>Ui,NoNormalPacking:()=>$m,NoToneMapping:()=>$n,NormalAnimationBlendMode:()=>fc,NormalBlending:()=>hr,NormalGAPacking:()=>Zm,NormalRGPacking:()=>Ym,NotEqualCompare:()=>Ld,NotEqualDepth:()=>go,NotEqualStencilFunc:()=>c0,NumberKeyframeTrack:()=>rr,Object3D:()=>De,ObjectLoader:()=>Hh,ObjectSpaceNormalMap:()=>Td,OctahedronGeometry:()=>ua,OneFactor:()=>ba,OneMinusConstantAlphaFactor:()=>xd,OneMinusConstantColorFactor:()=>gd,OneMinusDstAlphaFactor:()=>ud,OneMinusDstColorFactor:()=>dd,OneMinusSrcAlphaFactor:()=>Ta,OneMinusSrcColorFactor:()=>El,OrthographicCamera:()=>Qi,PCFShadowMap:()=>Sa,PCFSoftShadowMap:()=>sd,PMREMGenerator:()=>mr,Path:()=>Ss,PerspectiveCamera:()=>Ke,Plane:()=>Qn,PlaneGeometry:()=>Pi,PlaneHelper:()=>xu,PointLight:()=>hl,PointLightHelper:()=>hu,Points:()=>To,PointsMaterial:()=>ta,PolarGridHelper:()=>du,PolyhedronGeometry:()=>Zi,PositionalAudio:()=>$h,PropertyBinding:()=>Ne,PropertyMixer:()=>Ml,QuadraticBezierCurve:()=>oa,QuadraticBezierCurve3:()=>la,Quaternion:()=>tn,QuaternionKeyframeTrack:()=>ar,QuaternionLinearInterpolant:()=>ol,R11_EAC_Format:()=>Hl,RED_GREEN_RGTC2_Format:()=>Fa,RED_RGTC1_Format:()=>cc,REVISION:()=>ed,RG11_EAC_Format:()=>Da,RGBADepthPacking:()=>Wm,RGBAFormat:()=>je,RGBAIntegerFormat:()=>Fl,RGBA_ASTC_10x10_Format:()=>ic,RGBA_ASTC_10x5_Format:()=>tc,RGBA_ASTC_10x6_Format:()=>ec,RGBA_ASTC_10x8_Format:()=>nc,RGBA_ASTC_12x10_Format:()=>sc,RGBA_ASTC_12x12_Format:()=>rc,RGBA_ASTC_4x4_Format:()=>ql,RGBA_ASTC_5x4_Format:()=>Xl,RGBA_ASTC_5x5_Format:()=>$l,RGBA_ASTC_6x5_Format:()=>Yl,RGBA_ASTC_6x6_Format:()=>Zl,RGBA_ASTC_8x5_Format:()=>Jl,RGBA_ASTC_8x6_Format:()=>Kl,RGBA_ASTC_8x8_Format:()=>Ql,RGBA_BPTC_Format:()=>ac,RGBA_ETC2_EAC_Format:()=>Gl,RGBA_PVRTC_2BPPV1_Format:()=>zl,RGBA_PVRTC_4BPPV1_Format:()=>Bl,RGBA_S3TC_DXT1_Format:()=>Ia,RGBA_S3TC_DXT3_Format:()=>La,RGBA_S3TC_DXT5_Format:()=>Na,RGBDepthPacking:()=>qm,RGBFormat:()=>Vu,RGBIntegerFormat:()=>Vm,RGB_BPTC_SIGNED_Format:()=>oc,RGB_BPTC_UNSIGNED_Format:()=>lc,RGB_ETC1_Format:()=>kl,RGB_ETC2_Format:()=>Vl,RGB_PVRTC_2BPPV1_Format:()=>Ol,RGB_PVRTC_4BPPV1_Format:()=>Ul,RGB_S3TC_DXT1_Format:()=>Pa,RGDepthPacking:()=>Xm,RGFormat:()=>es,RGIntegerFormat:()=>Dl,RawShaderMaterial:()=>fa,Ray:()=>$i,Raycaster:()=>nu,RectAreaLight:()=>dl,RedFormat:()=>Nl,RedIntegerFormat:()=>Ra,ReinhardToneMapping:()=>Ru,RenderObjectRefreshType:()=>b0,RenderTarget:()=>Yr,RenderTarget3D:()=>Kh,RepeatWrapping:()=>Xi,ReplaceStencilOp:()=>Km,ReverseSubtractEquation:()=>ad,RingGeometry:()=>Ho,SIGNED_R11_EAC_Format:()=>jl,SIGNED_RED_GREEN_RGTC2_Format:()=>uc,SIGNED_RED_RGTC1_Format:()=>hc,SIGNED_RG11_EAC_Format:()=>Wl,SRGBColorSpace:()=>Nn,SRGBTransfer:()=>Ce,Scene:()=>Wn,ShaderChunk:()=>ge,ShaderLib:()=>_i,ShaderMaterial:()=>wn,ShadowMaterial:()=>Zo,Shape:()=>bs,ShapeGeometry:()=>jo,ShapePath:()=>Au,ShapeUtils:()=>ti,ShortType:()=>Ou,Skeleton:()=>er,SkeletonHelper:()=>cu,SkinnedMesh:()=>_s,Source:()=>_h,Sphere:()=>en,SphereGeometry:()=>ws,Spherical:()=>su,SphericalHarmonics3:()=>ya,SplineCurve:()=>ca,SpotLight:()=>cl,SpotLightHelper:()=>lu,Sprite:()=>Ao,SpriteMaterial:()=>Kr,SrcAlphaFactor:()=>wa,SrcAlphaSaturateFactor:()=>pd,SrcColorFactor:()=>cd,StaticCopyUsage:()=>g0,StaticDrawUsage:()=>dc,StaticReadUsage:()=>d0,StereoCamera:()=>qh,StreamCopyUsage:()=>x0,StreamDrawUsage:()=>f0,StreamReadUsage:()=>m0,StringKeyframeTrack:()=>Li,SubtractEquation:()=>rd,SubtractiveBlending:()=>Tu,TOUCH:()=>Nm,TangentSpaceNormalMap:()=>Fi,TetrahedronGeometry:()=>Wo,Texture:()=>$e,TextureLoader:()=>Gh,TextureSource:()=>jn,TextureUtils:()=>Su,Timer:()=>yl,TimestampQuery:()=>y0,TorusGeometry:()=>qo,TorusKnotGeometry:()=>Xo,Triangle:()=>vs,TriangleFanDrawMode:()=>jm,TriangleStripDrawMode:()=>Hm,TrianglesDrawMode:()=>Gm,TubeGeometry:()=>$o,UVMapping:()=>Cl,Uint16BufferAttribute:()=>Zr,Uint32BufferAttribute:()=>Jr,Uint8BufferAttribute:()=>Sh,Uint8ClampedBufferAttribute:()=>bh,Uniform:()=>Qh,UniformsGroup:()=>tu,UniformsLib:()=>Dt,UniformsUtils:()=>zd,UnsignedByteType:()=>vn,UnsignedInt101111Type:()=>zu,UnsignedInt248Type:()=>Rs,UnsignedInt5999Type:()=>Bu,UnsignedIntType:()=>Un,UnsignedShort4444Type:()=>Il,UnsignedShort5551Type:()=>Ll,UnsignedShortType:()=>dr,VSMShadowMap:()=>cr,Vector2:()=>ct,Vector3:()=>R,Vector4:()=>re,VectorKeyframeTrack:()=>xa,VideoFrameTexture:()=>Ph,VideoTexture:()=>Eo,WebGL3DRenderTarget:()=>Ah,WebGLArrayRenderTarget:()=>yh,WebGLCoordinateSystem:()=>Bn,WebGLCubeRenderTarget:()=>Is,WebGLRenderTarget:()=>Ye,WebGLRenderer:()=>vc,WebGLUtils:()=>yg,WebGPUCoordinateSystem:()=>ms,WebXRController:()=>Qs,WireframeGeometry:()=>Yo,WrapAroundEnding:()=>Wr,ZeroCurvatureEnding:()=>fs,ZeroFactor:()=>Tl,ZeroSlopeEnding:()=>ds,ZeroStencilOp:()=>Jm,createCanvasElement:()=>Nd,error:()=>$t,getConsoleFunction:()=>C0,log:()=>$r,setConsoleFunction:()=>E0,warn:()=>It,warnOnce:()=>mn});var ed="188",Lm={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Nm={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},nd=0,bu=1,id=2,Dm=3,Fm=0,Sa=1,sd=2,cr=3,Xn=0,Tn=1,Ze=2,Cs=0,hr=1,wu=2,Tu=3,Eu=4,wl=5,Um=6,Ni=100,rd=101,ad=102,od=103,ld=104,Tl=200,ba=201,cd=202,El=203,wa=204,Ta=205,hd=206,ud=207,fd=208,dd=209,pd=210,md=211,gd=212,vd=213,xd=214,ho=0,$s=1,uo=2,Ys=3,fo=4,po=5,mo=6,go=7,Ea=0,_d=1,yd=2,$n=0,Cu=1,Ru=2,Pu=3,Iu=4,Lu=5,Nu=6,Du=7,vh="attached",Ad="detached",Cl=300,ii=301,Di=302,ur=303,fr=304,Xi=1e3,Dn=1001,Hr=1002,Re=1003,Ca=1004,Om=1004,Rl=1005,Bm=1005,Ae=1006,Fu=1007,zm=1007,Yn=1008,km=1008,vn=1009,Uu=1010,Ou=1011,dr=1012,Pl=1013,Un=1014,ln=1015,sn=1016,Il=1017,Ll=1018,Rs=1020,Bu=35902,zu=35899,ku=1021,Vu=1022,je=1023,pi=1026,xi=1027,Nl=1028,Ra=1029,es=1030,Dl=1031,Vm=1032,Fl=1033,Pa=33776,Ia=33777,La=33778,Na=33779,Ul=35840,Ol=35841,Bl=35842,zl=35843,kl=36196,Vl=37492,Gl=37496,Hl=37488,jl=37489,Da=37490,Wl=37491,ql=37808,Xl=37809,$l=37810,Yl=37811,Zl=37812,Jl=37813,Kl=37814,Ql=37815,tc=37816,ec=37817,nc=37818,ic=37819,sc=37820,rc=37821,ac=36492,oc=36494,lc=36495,cc=36283,hc=36284,Fa=36285,uc=36286,Md=2200,Sd=2201,bd=2202,jr=2300,vo=2301,ro=2302,xh=2303,fs=2400,ds=2401,Wr=2402,fc=2500,Gu=2501,Gm=0,Hm=1,jm=2,wd=3200,Wm=3201,qm=3202,Xm=3203,Fi=0,Td=1,Ui="",Nn="srgb",ps="srgb-linear",qr="linear",Ce="srgb",$m="",Ym="rg",Zm="ga",Jm=0,ao=7680,Km=7681,Qm=7682,t0=7683,e0=34055,n0=34056,i0=5386,s0=512,r0=513,a0=514,o0=515,l0=516,c0=517,h0=518,Ed=519,Cd=512,Rd=513,Pd=514,Ua=515,Id=516,Ld=517,Hu=518,ju=519,dc=35044,u0=35048,f0=35040,d0=35045,p0=35049,m0=35041,g0=35046,v0=35050,x0=35042,_0="100",Ps="300 es",Bn=2e3,ms=2001,y0={COMPUTE:"compute",RENDER:"render"},A0={PERSPECTIVE:"perspective",LINEAR:"linear",FLAT:"flat"},M0={NORMAL:"normal",CENTROID:"centroid",SAMPLE:"sample",FIRST:"first",EITHER:"either"},S0={TEXTURE_COMPARE:"depthTextureCompare"},b0={NONE:0,SHARED:1,FULL:2};function ev(s){for(let t=s.length-1;t>=0;--t)if(s[t]>=65535)return!0;return!1}function dp(s,t){let e=s.length;for(s.push(t);e>0;){let n=e-1>>1;if(s[n]<=t)break;s[e]=s[n],e=n}s[e]=t}function pp(s){let t=s[0],e=s.pop(),n=s.length;if(n===0)return t;let i=0,r;for(;(r=2*i+1)<n&&(r+1<n&&s[r+1]<s[r]&&r++,!(s[r]>=e));)s[i]=s[r],i=r;return s[i]=e,t}var w0={Int8Array,Uint8Array,Uint8ClampedArray,Int16Array,Uint16Array,Int32Array,Uint32Array,Float32Array,Float64Array};typeof Float16Array<"u"&&(w0.Float16Array=Float16Array);function kr(s,t){return new w0[s](t)}function T0(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function Xr(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function Nd(){let s=Xr("canvas");return s.style.display="block",s}var mp={},gs=null;function E0(s){gs=s}function C0(){return gs}function $r(...s){let t="THREE."+s.shift();gs?gs("log",t,...s):console.log(t,...s)}function R0(s){let t=s[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=s[1];e&&e.isStackTrace?s[0]+=" "+e.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function It(...s){s=R0(s);let t="THREE."+s.shift();if(gs)gs("warn",t,...s);else{let e=s[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...s)}}function $t(...s){s=R0(s);let t="THREE."+s.shift();if(gs)gs("error",t,...s);else{let e=s[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...s)}}function mn(...s){let t=s.join(" ");t in mp||(mp[t]=!0,It(...s))}function P0(s,t,e){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(t,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var I0={[ho]:ho,[uo]:mo,[fo]:fo,[Ys]:po,[$s]:$s,[mo]:uo,[go]:go,[po]:Ys},zn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let i=n[t];if(i!==void 0){let r=i.indexOf(e);r!==-1&&i.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let i=n.slice(0);for(let r=0,a=i.length;r<a;r++)i[r].call(this,t);t.target=null}}},Mn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],gp=1234567,Xs=Math.PI/180,Zs=180/Math.PI;function si(){let s=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Mn[s&255]+Mn[s>>8&255]+Mn[s>>16&255]+Mn[s>>24&255]+"-"+Mn[t&255]+Mn[t>>8&255]+"-"+Mn[t>>16&15|64]+Mn[t>>24&255]+"-"+Mn[e&63|128]+Mn[e>>8&255]+"-"+Mn[e>>16&255]+Mn[e>>24&255]+Mn[n&255]+Mn[n>>8&255]+Mn[n>>16&255]+Mn[n>>24&255]).toLowerCase()}function oe(s,t,e){return Math.max(t,Math.min(e,s))}function Dd(s,t){return(s%t+t)%t}function nv(s,t,e,n,i){return n+(s-t)*(i-n)/(e-t)}function iv(s,t,e){return s!==t?(e-s)/(t-s):0}function oo(s,t,e){return(1-e)*s+e*t}function sv(s,t,e,n){return oo(s,t,1-Math.exp(-e*n))}function rv(s,t=1){return t-Math.abs(Dd(s,t*2)-t)}function av(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*(3-2*s))}function ov(s,t,e){return s<=t?0:s>=e?1:(s=(s-t)/(e-t),s*s*s*(s*(s*6-15)+10))}function lv(s,t){return s+Math.floor(Math.random()*(t-s+1))}function cv(s,t){return s+Math.random()*(t-s)}function hv(s){return s*(.5-Math.random())}function uv(s){s!==void 0&&(gp=s);let t=gp+=1831565813;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function fv(s){return s*Xs}function dv(s){return s*Zs}function pv(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function mv(s){return Math.pow(2,Math.ceil(Math.log2(s)))}function pc(s){return Math.pow(2,Math.floor(Math.log2(s)))}function gv(s,t,e,n,i){let r=Math.cos,a=Math.sin,o=r(e/2),c=a(e/2),l=r((t+n)/2),h=a((t+n)/2),f=r((t-n)/2),u=a((t-n)/2),d=r((n-t)/2),p=a((n-t)/2);switch(i){case"XYX":s.set(o*h,c*f,c*u,o*l);break;case"YZY":s.set(c*u,o*h,c*f,o*l);break;case"ZXZ":s.set(c*f,c*u,o*h,o*l);break;case"XZX":s.set(o*h,c*p,c*d,o*l);break;case"YXY":s.set(c*d,o*h,c*p,o*l);break;case"ZYZ":s.set(c*p,c*d,o*h,o*l);break;default:It("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Wu(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Fd(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Wu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/e,-1)}function Ud(s,t){if(t.constructor===Float32Array||typeof Float16Array<"u"&&t.constructor===Float16Array)return s;let e=Wu(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*e)}var L0={DEG2RAD:Xs,RAD2DEG:Zs,generateUUID:si,clamp:oe,euclideanModulo:Dd,mapLinear:nv,inverseLerp:iv,lerp:oo,damp:sv,pingpong:rv,smoothstep:av,smootherstep:ov,randInt:lv,randFloat:cv,randFloatSpread:hv,seededRandom:uv,degToRad:fv,radToDeg:dv,isPowerOfTwo:pv,ceilPowerOfTwo:mv,floorPowerOfTwo:pc,setQuaternionFromProperEuler:gv,normalize:Ud,denormalize:Fd},ct=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,i=t.elements;return this.x=i[0]*e+i[3]*n+i[6],this.y=i[1]*e+i[4]*n+i[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),i=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*i+t.x,this.y=r*i+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},tn=class{constructor(t=0,e=0,n=0,i=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=i}static slerpFlat(t,e,n,i,r,a,o){let c=n[i+0],l=n[i+1],h=n[i+2],f=n[i+3],u=r[a+0],d=r[a+1],p=r[a+2],v=r[a+3];if(f!==v||c!==u||l!==d||h!==p){let m=c*u+l*d+h*p+f*v;m<0&&(u=-u,d=-d,p=-p,v=-v,m=-m);let g=1-o;if(m<.9995){let y=Math.acos(m),A=Math.sin(y);g=Math.sin(g*y)/A,o=Math.sin(o*y)/A,c=c*g+u*o,l=l*g+d*o,h=h*g+p*o,f=f*g+v*o}else{c=c*g+u*o,l=l*g+d*o,h=h*g+p*o,f=f*g+v*o;let y=1/Math.sqrt(c*c+l*l+h*h+f*f);c*=y,l*=y,h*=y,f*=y}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,i,r,a){let o=n[i],c=n[i+1],l=n[i+2],h=n[i+3],f=r[a],u=r[a+1],d=r[a+2],p=r[a+3];return t[e]=o*p+h*f+c*d-l*u,t[e+1]=c*p+h*u+l*f-o*d,t[e+2]=l*p+h*d+o*u-c*f,t[e+3]=h*p-o*f-c*u-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,i){return this._x=t,this._y=e,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,i=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(i/2),f=o(r/2),u=c(n/2),d=c(i/2),p=c(r/2);switch(a){case"XYZ":this._x=u*h*f+l*d*p,this._y=l*d*f-u*h*p,this._z=l*h*p+u*d*f,this._w=l*h*f-u*d*p;break;case"YXZ":this._x=u*h*f+l*d*p,this._y=l*d*f-u*h*p,this._z=l*h*p-u*d*f,this._w=l*h*f+u*d*p;break;case"ZXY":this._x=u*h*f-l*d*p,this._y=l*d*f+u*h*p,this._z=l*h*p+u*d*f,this._w=l*h*f-u*d*p;break;case"ZYX":this._x=u*h*f-l*d*p,this._y=l*d*f+u*h*p,this._z=l*h*p-u*d*f,this._w=l*h*f+u*d*p;break;case"YZX":this._x=u*h*f+l*d*p,this._y=l*d*f+u*h*p,this._z=l*h*p-u*d*f,this._w=l*h*f-u*d*p;break;case"XZY":this._x=u*h*f-l*d*p,this._y=l*d*f-u*h*p,this._z=l*h*p+u*d*f,this._w=l*h*f+u*d*p;break;default:It("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,i=Math.sin(n);return this._x=t.x*i,this._y=t.y*i,this._z=t.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],i=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],f=e[10],u=n+o+f;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(a-i)*d}else if(n>o&&n>f){let d=2*Math.sqrt(1+n-o-f);this._w=(h-c)/d,this._x=.25*d,this._y=(i+a)/d,this._z=(r+l)/d}else if(o>f){let d=2*Math.sqrt(1+o-n-f);this._w=(r-l)/d,this._x=(i+a)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+f-n-o);this._w=(a-i)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(oe(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let i=Math.min(1,e/n);return this.slerp(t,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+i*l-r*c,this._y=i*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-i*o,this._w=a*h-n*o-i*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,i=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,i=-i,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+i*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(t),i*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},R=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(vp.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(vp.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*i,this.y=r[1]*e+r[4]*n+r[7]*i,this.z=r[2]*e+r[5]*n+r[8]*i,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*i+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*i+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*i+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,i=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*i-o*n),h=2*(o*e-r*i),f=2*(r*n-a*e);return this.x=e+c*l+a*f-o*h,this.y=n+c*h+o*l-r*f,this.z=i+c*f+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,i=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*i,this.y=r[1]*e+r[5]*n+r[9]*i,this.z=r[2]*e+r[6]*n+r[10]*i,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,i=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=i*c-r*o,this.y=r*a-n*c,this.z=n*o-i*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return rf.copy(this).projectOnVector(t),this.sub(rf)}reflect(t){return this.sub(rf.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(oe(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,i=this.z-t.z;return e*e+n*n+i*i}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let i=Math.sin(e)*t;return this.x=i*Math.sin(n),this.y=Math.cos(e)*t,this.z=i*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),i=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=i,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},rf=new R,vp=new tn,he=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,i,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,c,l)}set(t,e,n,i,r,a,o,c,l){let h=this.elements;return h[0]=t,h[1]=i,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],f=n[7],u=n[2],d=n[5],p=n[8],v=i[0],m=i[3],g=i[6],y=i[1],A=i[4],_=i[7],T=i[2],M=i[5],x=i[8];return r[0]=a*v+o*y+c*T,r[3]=a*m+o*A+c*M,r[6]=a*g+o*_+c*x,r[1]=l*v+h*y+f*T,r[4]=l*m+h*A+f*M,r[7]=l*g+h*_+f*x,r[2]=u*v+d*y+p*T,r[5]=u*m+d*A+p*M,r[8]=u*g+d*_+p*x,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+i*r*l-i*a*c}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],f=h*a-o*l,u=o*c-h*r,d=l*r-a*c,p=e*f+n*u+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let v=1/p;return t[0]=f*v,t[1]=(i*l-h*n)*v,t[2]=(o*n-i*a)*v,t[3]=u*v,t[4]=(h*e-i*c)*v,t[5]=(i*r-o*e)*v,t[6]=d*v,t[7]=(n*c-l*e)*v,t[8]=(a*e-n*r)*v,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,i,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-i*l,i*c,-i*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return mn("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(af.makeScale(t,e)),this}rotate(t){return mn("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(af.makeRotation(-t)),this}translate(t,e){return mn("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(af.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<9;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},af=new he,xp=new he().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),_p=new he().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function vv(){let s={enabled:!0,workingColorSpace:ps,spaces:{},convert:function(i,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Ce&&(i.r=qi(i.r),i.g=qi(i.g),i.b=qi(i.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Ce&&(i.r=Gr(i.r),i.g=Gr(i.g),i.b=Gr(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ui?qr:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,a){return i.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ps]:{primaries:t,whitePoint:n,transfer:qr,toXYZ:xp,fromXYZ:_p,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Nn},outputColorSpaceConfig:{drawingBufferColorSpace:Nn}},[Nn]:{primaries:t,whitePoint:n,transfer:Ce,toXYZ:xp,fromXYZ:_p,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Nn}}}),s}var ye=vv();function qi(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function Gr(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var yr,xo=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{yr===void 0&&(yr=Xr("canvas")),yr.width=t.width,yr.height=t.height;let i=yr.getContext("2d");t instanceof ImageData?i.putImageData(t,0,0):i.drawImage(t,0,0,t.width,t.height),n=yr}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=Xr("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let i=n.getImageData(0,0,t.width,t.height),r=i.data;for(let a=0;a<r.length;a++)r[a]=qi(r[a]/255)*255;return n.putImageData(i,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(qi(e[n]/255)*255):e[n]=qi(e[n]);return{data:e,width:t.width,height:t.height}}else return It("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},xv=0,jn=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:xv++}),this.uuid=si(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let a=0,o=i.length;a<o;a++)i[a].isDataTexture?r.push(of(i[a].image)):r.push(of(i[a]))}else r=of(i);n.url=r}return e||(t.images[this.uuid]=n),n}};function of(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?xo.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(It("Texture: Unable to serialize Texture."),{})}var _h=class extends jn{constructor(t=null){mn('Source: "Source" has been renamed to "TextureSource". Please update your code to use "THREE.TextureSource" instead.'),super(t),this.isSource=!0}},_v=0,lf=new R,$e=class s extends zn{constructor(t=s.DEFAULT_IMAGE,e=s.DEFAULT_MAPPING,n=Dn,i=Dn,r=Ae,a=Yn,o=je,c=vn,l=s.DEFAULT_ANISOTROPY,h=Ui){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:_v++}),this.uuid=si(),this.name="",this.source=new jn(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new ct(0,0),this.repeat=new ct(1,1),this.center=new ct(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new he,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(lf).x}get height(){return this.source.getSize(lf).y}get depth(){return this.source.getSize(lf).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){It(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){It(`Texture.setValues(): property '${e}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==Cl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Xi:t.x=t.x-Math.floor(t.x);break;case Dn:t.x=t.x<0?0:1;break;case Hr:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Xi:t.y=t.y-Math.floor(t.y);break;case Dn:t.y=t.y<0?0:1;break;case Hr:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};$e.DEFAULT_IMAGE=null;$e.DEFAULT_MAPPING=Cl;$e.DEFAULT_ANISOTROPY=1;var re=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,i=1){this.x=t,this.y=e,this.z=n,this.w=i}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,i){return this.x=t,this.y=e,this.z=n,this.w=i,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,i=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*i+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*i+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*i+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*i+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){let e=oe(t.w,-1,1);this.w=2*Math.acos(e);let n=Math.sqrt(1-e*e);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/n,this.y=t.y/n,this.z=t.z/n),this}setAxisAngleFromRotationMatrix(t){let e,n,i,r,c=t.elements,l=c[0],h=c[4],f=c[8],u=c[1],d=c[5],p=c[9],v=c[2],m=c[6],g=c[10];if(Math.abs(h-u)<.01&&Math.abs(f-v)<.01&&Math.abs(p-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(f+v)<.1&&Math.abs(p+m)<.1&&Math.abs(l+d+g-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let A=(l+1)/2,_=(d+1)/2,T=(g+1)/2,M=(h+u)/4,x=(f+v)/4,S=(p+m)/4;return A>_&&A>T?A<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(A),i=M/n,r=x/n):_>T?_<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(_),n=M/i,r=S/i):T<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(T),n=x/r,i=S/r),this.set(n,i,r,e),this}let y=Math.sqrt((m-p)*(m-p)+(f-v)*(f-v)+(u-h)*(u-h));return Math.abs(y)<.001&&(y=1),this.x=(m-p)/y,this.y=(f-v)/y,this.z=(u-h)/y,this.w=Math.acos((l+d+g-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=oe(this.x,t.x,e.x),this.y=oe(this.y,t.y,e.y),this.z=oe(this.z,t.z,e.z),this.w=oe(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=oe(this.x,t,e),this.y=oe(this.y,t,e),this.z=oe(this.z,t,e),this.w=oe(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(oe(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Yr=class extends zn{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Ae,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new re(0,0,t,e),this.scissorTest=!1,this.viewport=new re(0,0,t,e),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new $e({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Ae,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let r=0,a=this.textures.length;r<a;r++){let o=this.textures[r],c=o.images?o.images[0]:o.image;c.width=t,c.height=e,c.depth=n,o.isData3DTexture!==!0&&(o.isArrayTexture=c.depth>1)}let i=this._depthTexture;this.textures.length===0&&i!==null&&i.renderTarget===this&&(i.image.width=t,i.image.height=e,i.image.depth=n),this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let i=Object.assign({},t.textures[e].image);this.textures[e].source=new jn(i)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ye=class extends Yr{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Js=class extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Re,this.minFilter=Re,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},yh=class extends Ye{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGLArrayRenderTarget=!0,this.depth=n,this.texture=new Js(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},mi=class extends $e{constructor(t=null,e=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:i},this.magFilter=Re,this.minFilter=Re,this.wrapR=Dn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}},Ah=class extends Ye{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isWebGL3DRenderTarget=!0,this.depth=n,this.texture=new mi(null,t,e,n),this._setTextureOptions(i),this.texture.isRenderTargetTexture=!0}},Yt=class s{static{this.prototype.isMatrix4=!0}constructor(t,e,n,i,r,a,o,c,l,h,f,u,d,p,v,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,i,r,a,o,c,l,h,f,u,d,p,v,m)}set(t,e,n,i,r,a,o,c,l,h,f,u,d,p,v,m){let g=this.elements;return g[0]=t,g[4]=e,g[8]=n,g[12]=i,g[1]=r,g[5]=a,g[9]=o,g[13]=c,g[2]=l,g[6]=h,g[10]=f,g[14]=u,g[3]=d,g[7]=p,g[11]=v,g[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,i=1/Ar.setFromMatrixColumn(t,0).length(),r=1/Ar.setFromMatrixColumn(t,1).length(),a=1/Ar.setFromMatrixColumn(t,2).length();return e[0]=n[0]*i,e[1]=n[1]*i,e[2]=n[2]*i,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,i=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(i),l=Math.sin(i),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*f,p=o*h,v=o*f;e[0]=c*h,e[4]=-c*f,e[8]=l,e[1]=d+p*l,e[5]=u-v*l,e[9]=-o*c,e[2]=v-u*l,e[6]=p+d*l,e[10]=a*c}else if(t.order==="YXZ"){let u=c*h,d=c*f,p=l*h,v=l*f;e[0]=u+v*o,e[4]=p*o-d,e[8]=a*l,e[1]=a*f,e[5]=a*h,e[9]=-o,e[2]=d*o-p,e[6]=v+u*o,e[10]=a*c}else if(t.order==="ZXY"){let u=c*h,d=c*f,p=l*h,v=l*f;e[0]=u-v*o,e[4]=-a*f,e[8]=p+d*o,e[1]=d+p*o,e[5]=a*h,e[9]=v-u*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let u=a*h,d=a*f,p=o*h,v=o*f;e[0]=c*h,e[4]=p*l-d,e[8]=u*l+v,e[1]=c*f,e[5]=v*l+u,e[9]=d*l-p,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let u=a*c,d=a*l,p=o*c,v=o*l;e[0]=c*h,e[4]=v-u*f,e[8]=p*f+d,e[1]=f,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=d*f+p,e[10]=u-v*f}else if(t.order==="XZY"){let u=a*c,d=a*l,p=o*c,v=o*l;e[0]=c*h,e[4]=-f,e[8]=l*h,e[1]=u*f+v,e[5]=a*h,e[9]=d*f-p,e[2]=p*f-d,e[6]=o*h,e[10]=v*f+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(yv,t,Av)}lookAt(t,e,n){let i=this.elements;return Gn.subVectors(t,e),Gn.lengthSq()===0&&(Gn.z=1),Gn.normalize(),os.crossVectors(n,Gn),os.lengthSq()===0&&(Math.abs(n.z)===1?Gn.x+=1e-4:Gn.z+=1e-4,Gn.normalize(),os.crossVectors(n,Gn)),os.normalize(),Sc.crossVectors(Gn,os),i[0]=os.x,i[4]=Sc.x,i[8]=Gn.x,i[1]=os.y,i[5]=Sc.y,i[9]=Gn.y,i[2]=os.z,i[6]=Sc.z,i[10]=Gn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,i=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],f=n[5],u=n[9],d=n[13],p=n[2],v=n[6],m=n[10],g=n[14],y=n[3],A=n[7],_=n[11],T=n[15],M=i[0],x=i[4],S=i[8],P=i[12],E=i[1],N=i[5],k=i[9],D=i[13],V=i[2],H=i[6],J=i[10],F=i[14],K=i[3],j=i[7],B=i[11],q=i[15];return r[0]=a*M+o*E+c*V+l*K,r[4]=a*x+o*N+c*H+l*j,r[8]=a*S+o*k+c*J+l*B,r[12]=a*P+o*D+c*F+l*q,r[1]=h*M+f*E+u*V+d*K,r[5]=h*x+f*N+u*H+d*j,r[9]=h*S+f*k+u*J+d*B,r[13]=h*P+f*D+u*F+d*q,r[2]=p*M+v*E+m*V+g*K,r[6]=p*x+v*N+m*H+g*j,r[10]=p*S+v*k+m*J+g*B,r[14]=p*P+v*D+m*F+g*q,r[3]=y*M+A*E+_*V+T*K,r[7]=y*x+A*N+_*H+T*j,r[11]=y*S+A*k+_*J+T*B,r[15]=y*P+A*D+_*F+T*q,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],f=t[6],u=t[10],d=t[14],p=t[3],v=t[7],m=t[11],g=t[15],y=c*d-l*u,A=o*d-l*f,_=o*u-c*f,T=a*d-l*h,M=a*u-c*h,x=a*f-o*h;return e*(v*y-m*A+g*_)-n*(p*y-m*T+g*M)+i*(p*A-v*T+g*x)-r*(p*_-v*M+m*x)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],i=t[8],r=t[1],a=t[5],o=t[9],c=t[2],l=t[6],h=t[10];return e*(a*h-o*l)-n*(r*h-o*c)+i*(r*l-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let i=this.elements;return t.isVector3?(i[12]=t.x,i[13]=t.y,i[14]=t.z):(i[12]=t,i[13]=e,i[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],i=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],f=t[9],u=t[10],d=t[11],p=t[12],v=t[13],m=t[14],g=t[15],y=e*o-n*a,A=e*c-i*a,_=e*l-r*a,T=n*c-i*o,M=n*l-r*o,x=i*l-r*c,S=h*v-f*p,P=h*m-u*p,E=h*g-d*p,N=f*m-u*v,k=f*g-d*v,D=u*g-d*m,V=y*D-A*k+_*N+T*E-M*P+x*S;if(V===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let H=1/V;return t[0]=(o*D-c*k+l*N)*H,t[1]=(i*k-n*D-r*N)*H,t[2]=(v*x-m*M+g*T)*H,t[3]=(u*M-f*x-d*T)*H,t[4]=(c*E-a*D-l*P)*H,t[5]=(e*D-i*E+r*P)*H,t[6]=(m*_-p*x-g*A)*H,t[7]=(h*x-u*_+d*A)*H,t[8]=(a*k-o*E+l*S)*H,t[9]=(n*E-e*k-r*S)*H,t[10]=(p*M-v*_+g*y)*H,t[11]=(f*_-h*M-d*y)*H,t[12]=(o*P-a*N-c*S)*H,t[13]=(e*N-n*P+i*S)*H,t[14]=(v*A-p*T-m*y)*H,t[15]=(h*T-f*A+u*y)*H,this}scale(t){let e=this.elements,n=t.x,i=t.y,r=t.z;return e[0]*=n,e[4]*=i,e[8]*=r,e[1]*=n,e[5]*=i,e[9]*=r,e[2]*=n,e[6]*=i,e[10]*=r,e[3]*=n,e[7]*=i,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],i=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,i))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),i=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-i*c,l*c+i*o,0,l*o+i*c,h*o+n,h*c-i*a,0,l*c-i*o,h*c+i*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,i,r,a){return this.set(1,n,r,0,t,1,a,0,e,i,1,0,0,0,0,1),this}compose(t,e,n){let i=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,f=o+o,u=r*l,d=r*h,p=r*f,v=a*h,m=a*f,g=o*f,y=c*l,A=c*h,_=c*f,T=n.x,M=n.y,x=n.z;return i[0]=(1-(v+g))*T,i[1]=(d+_)*T,i[2]=(p-A)*T,i[3]=0,i[4]=(d-_)*M,i[5]=(1-(u+g))*M,i[6]=(m+y)*M,i[7]=0,i[8]=(p+A)*x,i[9]=(m-y)*x,i[10]=(1-(u+v))*x,i[11]=0,i[12]=t.x,i[13]=t.y,i[14]=t.z,i[15]=1,this}decompose(t,e,n){let i=this.elements;t.x=i[12],t.y=i[13],t.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=Ar.set(i[0],i[1],i[2]).length(),o=Ar.set(i[4],i[5],i[6]).length(),c=Ar.set(i[8],i[9],i[10]).length();r<0&&(a=-a),li.copy(this);let l=1/a,h=1/o,f=1/c;return li.elements[0]*=l,li.elements[1]*=l,li.elements[2]*=l,li.elements[4]*=h,li.elements[5]*=h,li.elements[6]*=h,li.elements[8]*=f,li.elements[9]*=f,li.elements[10]*=f,e.setFromRotationMatrix(li),n.x=a,n.y=o,n.z=c,this}makePerspective(t,e,n,i,r,a,o=Bn,c=!1){let l=this.elements,h=2*r/(e-t),f=2*r/(n-i),u=(e+t)/(e-t),d=(n+i)/(n-i),p,v;if(c)p=r/(a-r),v=a*r/(a-r);else if(o===Bn)p=-(a+r)/(a-r),v=-2*a*r/(a-r);else if(o===ms)p=-a/(a-r),v=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=f,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,i,r,a,o=Bn,c=!1){let l=this.elements,h=2/(e-t),f=2/(n-i),u=-(e+t)/(e-t),d=-(n+i)/(n-i),p,v;if(c)p=1/(a-r),v=a/(a-r);else if(o===Bn)p=-2/(a-r),v=-(a+r)/(a-r);else if(o===ms)p=-1/(a-r),v=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=f,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=p,l[14]=v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let i=0;i<16;i++)if(e[i]!==n[i])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ar=new R,li=new Yt,yv=new R(0,0,0),Av=new R(1,1,1),os=new R,Sc=new R,Gn=new R,yp=new Yt,Ap=new tn,kn=class s{constructor(t=0,e=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=i}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,i=this._order){return this._x=t,this._y=e,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let i=t.elements,r=i[0],a=i[4],o=i[8],c=i[1],l=i[5],h=i[9],f=i[2],u=i[6],d=i[10];switch(e){case"XYZ":this._y=Math.asin(oe(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-oe(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(oe(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-oe(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(oe(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-oe(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:It("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return yp.makeRotationFromQuaternion(t),this.setFromRotationMatrix(yp,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Ap.setFromEuler(this),this.setFromQuaternion(Ap,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};kn.DEFAULT_ORDER="XYZ";var Ks=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Mv=0,Mp=new R,Mr=new tn,zi=new Yt,bc=new R,qa=new R,Sv=new R,bv=new tn,Sp=new R(1,0,0),bp=new R(0,1,0),wp=new R(0,0,1),Tp={type:"added"},wv={type:"removed"},Sr={type:"childadded",child:null},cf={type:"childremoved",child:null},hf=!0,uf=!0,De=class s extends zn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Mv++}),this.uuid=si(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let t=new R,e=new kn,n=new tn,i=new R(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Yt},normalMatrix:{value:new he}}),this.matrix=new Yt,this.matrixWorld=new Yt,this.matrixAutoUpdate=hf,this.matrixWorldAutoUpdate=uf,this.matrixWorldNeedsUpdate=!1,this.layers=new Ks,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Mr.setFromAxisAngle(t,e),this.quaternion.multiply(Mr),this}rotateOnWorldAxis(t,e){return Mr.setFromAxisAngle(t,e),this.quaternion.premultiply(Mr),this}rotateX(t){return this.rotateOnAxis(Sp,t)}rotateY(t){return this.rotateOnAxis(bp,t)}rotateZ(t){return this.rotateOnAxis(wp,t)}translateOnAxis(t,e){return Mp.copy(t).applyQuaternion(this.quaternion),this.position.add(Mp.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Sp,t)}translateY(t){return this.translateOnAxis(bp,t)}translateZ(t){return this.translateOnAxis(wp,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(zi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?bc.copy(t):bc.set(t,e,n);let i=this.parent;this.updateWorldMatrix(!0,!1),qa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?zi.lookAt(qa,bc,this.up):zi.lookAt(bc,qa,this.up),this.quaternion.setFromRotationMatrix(zi),i&&(zi.extractRotation(i.matrixWorld),Mr.setFromRotationMatrix(zi),this.quaternion.premultiply(Mr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?($t("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Tp),Sr.child=t,this.dispatchEvent(Sr),Sr.child=null):$t("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(wv),cf.child=t,this.dispatchEvent(cf),cf.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),zi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),zi.multiply(t.parent.matrixWorld)),t.applyMatrix4(zi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Tp),Sr.child=t,this.dispatchEvent(Sr),Sr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,i=this.children.length;n<i;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let i=this.children;for(let r=0,a=i.length;r<a;r++)i[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qa,t,Sv),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(qa,bv,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,i=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*i,r[13]+=n-r[1]*e-r[5]*n-r[9]*i,r[14]+=i-r[2]*e-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,i=e.length;n<i;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let i=this.parent;if(t===!0&&i!==null&&i.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}return n}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,i.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(i.count=this.count),this.isInstancedMesh&&(i.type="InstancedMesh",i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(i.morphTexture=this.morphTexture.toJSON(t))),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(o=>({...o})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(t),i.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let f=c[l];r(t.shapes,f)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));i.material=o}else i.material=r(t.materials,this.material);if(this.children.length>0){i.children=[];for(let o=0;o<this.children.length;o++)i.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){i.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];i.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),f=a(t.shapes),u=a(t.skeletons),d=a(t.animations),p=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let i=t.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return mn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),hf}static set DEFAULT_MATRIX_AUTO_UPDATE(t){mn('Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.'),hf=t}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return mn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),uf}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(t){mn('Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.'),uf=t}};De.DEFAULT_UP=new R(0,1,0);var fn=class extends De{constructor(){super(),this.isGroup=!0,this.type="Group"}},Tv={type:"move"},Qs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new fn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new fn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new R,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new R),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new fn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new R,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new R,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let i=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let v of t.hand.values()){let m=e.getJointPose(v,n),g=this._getHandJoint(l,v);m!==null&&(g.matrix.fromArray(m.transform.matrix),g.matrix.decompose(g.position,g.quaternion,g.scale),g.matrixWorldNeedsUpdate=!0,g.jointRadius=m.radius),g.visible=m!==null}let h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],u=h.position.distanceTo(f.position),d=.02,p=.005;l.inputState.pinching&&u>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(i=e.getPose(t.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(o.matrix.fromArray(i.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,i.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(i.linearVelocity)):o.hasLinearVelocity=!1,i.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(i.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Tv)))}return o!==null&&(o.visible=i!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new fn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},N0={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ci={h:0,s:0,l:0},Us={h:0,s:0,l:0};function ff(s,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?s+(t-s)*6*e:e<1/2?t:e<2/3?s+(t-s)*6*(2/3-e):s}var Bt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let i=t;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Nn){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,ye.colorSpaceToWorking(this,e),this}setRGB(t,e,n,i=ye.workingColorSpace){return this.r=t,this.g=e,this.b=n,ye.colorSpaceToWorking(this,i),this}setHSL(t,e,n,i=ye.workingColorSpace){if(t=Dd(t,1),e=oe(e,0,1),n=oe(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=ff(a,r,t+1/3),this.g=ff(a,r,t),this.b=ff(a,r,t-1/3)}return ye.colorSpaceToWorking(this,i),this}setStyle(t,e=Nn){function n(r){r!==void 0&&parseFloat(r)<1&&It("Color: Alpha component of "+t+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=i[1],o=i[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:It("Color: Unknown color model "+t)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=i[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);It("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Nn){let n=N0[t.toLowerCase()];return n!==void 0?this.setHex(n,e):It("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=qi(t.r),this.g=qi(t.g),this.b=qi(t.b),this}copyLinearToSRGB(t){return this.r=Gr(t.r),this.g=Gr(t.g),this.b=Gr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Nn){return ye.workingToColorSpace(Sn.copy(this),t),Math.round(oe(Sn.r*255,0,255))*65536+Math.round(oe(Sn.g*255,0,255))*256+Math.round(oe(Sn.b*255,0,255))}getHexString(t=Nn){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=ye.workingColorSpace){ye.workingToColorSpace(Sn.copy(this),e);let n=Sn.r,i=Sn.g,r=Sn.b,a=Math.max(n,i,r),o=Math.min(n,i,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let f=a-o;switch(l=h<=.5?f/(a+o):f/(2-a-o),a){case n:c=(i-r)/f+(i<r?6:0);break;case i:c=(r-n)/f+2;break;case r:c=(n-i)/f+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=ye.workingColorSpace){return ye.workingToColorSpace(Sn.copy(this),e),t.r=Sn.r,t.g=Sn.g,t.b=Sn.b,t}getStyle(t=Nn){ye.workingToColorSpace(Sn.copy(this),t);let e=Sn.r,n=Sn.g,i=Sn.b;return t!==Nn?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(t,e,n){return this.getHSL(ci),this.setHSL(ci.h+t,ci.s+e,ci.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ci),t.getHSL(Us),ci.s===0&&(ci.h=Us.h),Us.s===0&&(Us.h=ci.h);let n=oo(ci.h,Us.h,e),i=oo(ci.s,Us.s,e),r=oo(ci.l,Us.l,e);return this.setHSL(n,i,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,i=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*i,this.g=r[1]*e+r[4]*n+r[7]*i,this.b=r[2]*e+r[5]*n+r[8]*i,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Sn=new Bt;Bt.NAMES=N0;var _o=class s{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Bt(t),this.density=e}clone(){return new s(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}},yo=class s{constructor(t,e=1,n=1e3){this.isFog=!0,this.name="",this.color=new Bt(t),this.near=e,this.far=n}clone(){return new s(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},Wn=class extends De{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new kn,this.environmentIntensity=1,this.environmentRotation=new kn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},hi=new R,ki=new R,df=new R,Vi=new R,br=new R,wr=new R,Ep=new R,pf=new R,mf=new R,gf=new R,vf=new re,xf=new re,_f=new re,vs=class s{constructor(t=new R,e=new R,n=new R){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,i){i.subVectors(n,e),hi.subVectors(t,e),i.cross(hi);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(t,e,n,i,r){hi.subVectors(i,e),ki.subVectors(n,e),df.subVectors(t,e);let a=hi.dot(hi),o=hi.dot(ki),c=hi.dot(df),l=ki.dot(ki),h=ki.dot(df),f=a*l-o*o;if(f===0)return r.set(0,0,0),null;let u=1/f,d=(l*c-o*h)*u,p=(a*h-o*c)*u;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,i){return this.getBarycoord(t,e,n,i,Vi)===null?!1:Vi.x>=0&&Vi.y>=0&&Vi.x+Vi.y<=1}static getInterpolation(t,e,n,i,r,a,o,c){return this.getBarycoord(t,e,n,i,Vi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Vi.x),c.addScaledVector(a,Vi.y),c.addScaledVector(o,Vi.z),c)}static getInterpolatedAttribute(t,e,n,i,r,a){return vf.setScalar(0),xf.setScalar(0),_f.setScalar(0),vf.fromBufferAttribute(t,e),xf.fromBufferAttribute(t,n),_f.fromBufferAttribute(t,i),a.setScalar(0),a.addScaledVector(vf,r.x),a.addScaledVector(xf,r.y),a.addScaledVector(_f,r.z),a}static isFrontFacing(t,e,n,i){return hi.subVectors(n,e),ki.subVectors(t,e),hi.cross(ki).dot(i)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,i){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[i]),this}setFromAttributeAndIndices(t,e,n,i){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,i),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return hi.subVectors(this.c,this.b),ki.subVectors(this.a,this.b),hi.cross(ki).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return s.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return s.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,i,r){return s.getInterpolation(t,this.a,this.b,this.c,e,n,i,r)}containsPoint(t){return s.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return s.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,i=this.b,r=this.c,a,o;br.subVectors(i,n),wr.subVectors(r,n),pf.subVectors(t,n);let c=br.dot(pf),l=wr.dot(pf);if(c<=0&&l<=0)return e.copy(n);mf.subVectors(t,i);let h=br.dot(mf),f=wr.dot(mf);if(h>=0&&f<=h)return e.copy(i);let u=c*f-h*l;if(u<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),e.copy(n).addScaledVector(br,a);gf.subVectors(t,r);let d=br.dot(gf),p=wr.dot(gf);if(p>=0&&d<=p)return e.copy(r);let v=d*l-c*p;if(v<=0&&l>=0&&p<=0)return o=l/(l-p),e.copy(n).addScaledVector(wr,o);let m=h*p-d*f;if(m<=0&&f-h>=0&&d-p>=0)return Ep.subVectors(r,i),o=(f-h)/(f-h+(d-p)),e.copy(i).addScaledVector(Ep,o);let g=1/(m+v+u);return a=v*g,o=u*g,e.copy(n).addScaledVector(br,a).addScaledVector(wr,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},on=class{constructor(t=new R(1/0,1/0,1/0),e=new R(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ui.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ui.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ui.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,ui):ui.fromBufferAttribute(r,a),ui.applyMatrix4(t.matrixWorld),this.expandByPoint(ui);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),wc.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),wc.copy(n.boundingBox)),wc.applyMatrix4(t.matrixWorld),this.union(wc)}let i=t.children;for(let r=0,a=i.length;r<a;r++)this.expandByObject(i[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return t.isEmpty()?!1:(this.clampPoint(t.center,ui),ui.distanceToSquared(t.center)<=t.radius*t.radius)}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty()||(this.getCenter(Xa),Tc.subVectors(this.max,Xa),Tr.subVectors(t.a,Xa),Er.subVectors(t.b,Xa),Cr.subVectors(t.c,Xa),!yf(Ev,Tr,Er,Cr,Tc)))return!1;ls.subVectors(Er,Tr),cs.subVectors(Cr,Er),Os.subVectors(Tr,Cr);let e=[0,-ls.z,ls.y,0,-cs.z,cs.y,0,-Os.z,Os.y,ls.z,0,-ls.x,cs.z,0,-cs.x,Os.z,0,-Os.x,-ls.y,ls.x,0,-cs.y,cs.x,0,-Os.y,Os.x,0];return yf(e,Tr,Er,Cr,Tc)?(Ec.crossVectors(ls,cs),e=[Ec.x,Ec.y,Ec.z],yf(e,Tr,Er,Cr,Tc)):!1}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ui).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ui).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Gi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},Gi=[new R,new R,new R,new R,new R,new R,new R,new R],ui=new R,wc=new on,Tr=new R,Er=new R,Cr=new R,ls=new R,cs=new R,Os=new R,Xa=new R,Tc=new R,Ec=new R,Bs=new R,Ev=[1,0,0,0,1,0,0,0,1];function yf(s,t,e,n,i){for(let r=0,a=s.length-3;r<=a;r+=3){Bs.fromArray(s,r);let o=i.x*Math.abs(Bs.x)+i.y*Math.abs(Bs.y)+i.z*Math.abs(Bs.z),c=t.dot(Bs),l=e.dot(Bs),h=n.dot(Bs);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var Qe=new R,Cc=new ct,Cv=0,se=class extends zn{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Cv++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=dc,this.updateRanges=[],this.gpuType=ln,this.version=0,this._normalizationScale=t!==void 0?Wu(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[t+i]=e.array[n+i];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Cc.fromBufferAttribute(this,e),Cc.applyMatrix3(t),this.setXY(e,Cc.x,Cc.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyMatrix3(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyMatrix4(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.applyNormalMatrix(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Qe.fromBufferAttribute(this,e),Qe.transformDirection(t),this.setXYZ(e,Qe.x,Qe.y,Qe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,i){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=i,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Fd(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ud(t,this.array)}},Mh=class extends se{constructor(t,e,n){super(new Int8Array(t),e,n)}},Sh=class extends se{constructor(t,e,n){super(new Uint8Array(t),e,n)}},bh=class extends se{constructor(t,e,n){super(new Uint8ClampedArray(t),e,n)}},wh=class extends se{constructor(t,e,n){super(new Int16Array(t),e,n)}},Zr=class extends se{constructor(t,e,n){super(new Uint16Array(t),e,n)}},Th=class extends se{constructor(t,e,n){super(new Int32Array(t),e,n)}},Jr=class extends se{constructor(t,e,n){super(new Uint32Array(t),e,n)}},Eh=class extends se{constructor(t,e,n){typeof Float16Array<"u"?super(new Float16Array(t),e,n):(mn("Float16BufferAttribute: Float16Array is not supported. Falling back to Float32Array."),super(new Float32Array(t),e,n)),this.isFloat16BufferAttribute=!0}},Gt=class extends se{constructor(t,e,n){super(new Float32Array(t),e,n)}},Rv=new on,$a=new R,Af=new R,en=class{constructor(t=new R,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Rv.setFromPoints(t).getCenter(n);let i=0;for(let r=0,a=t.length;r<a;r++)i=Math.max(i,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(i),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return this.radius>=0&&t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){if(this.isEmpty()||t.isEmpty())return!1;let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;$a.subVectors(t,this.center);let e=$a.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),i=(n-this.radius)*.5;this.center.addScaledVector($a,i/n),this.radius+=i}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Af.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint($a.copy(t.center).add(Af)),this.expandByPoint($a.copy(t.center).sub(Af))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Pv=0,Kn=new Yt,Mf=new De,Rr=new R,Hn=new on,Ya=new on,bi=new R,Rc=new R,Pc=new R,ae=class s extends zn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Pv++}),this.uuid=si(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(ev(t)?Jr:Zr)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new he().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(t),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return Kn.makeRotationFromQuaternion(t),this.applyMatrix4(Kn),this}rotateX(t){return Kn.makeRotationX(t),this.applyMatrix4(Kn),this}rotateY(t){return Kn.makeRotationY(t),this.applyMatrix4(Kn),this}rotateZ(t){return Kn.makeRotationZ(t),this.applyMatrix4(Kn),this}translate(t,e,n){return Kn.makeTranslation(t,e,n),this.applyMatrix4(Kn),this}scale(t,e,n){return Kn.makeScale(t,e,n),this.applyMatrix4(Kn),this}lookAt(t){return Mf.lookAt(t),Mf.updateMatrix(),this.applyMatrix4(Mf.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Rr).negate(),this.translate(Rr.x,Rr.y,Rr.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let i=0,r=t.length;i<r;i++){let a=t[i];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new Gt(n,3))}else{let n=Math.min(t.length,e.count);for(let i=0;i<n;i++){let r=t[i];e.setXYZ(i,r.x,r.y,r.z||0)}t.length>e.count&&It("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new on);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){$t("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new R(-1/0,-1/0,-1/0),new R(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,i=e.length;n<i;n++){let r=e[n];Hn.setFromBufferAttribute(r),this.morphTargetsRelative?(Rc.addVectors(this.boundingBox.min,Hn.min),Pc.addVectors(this.boundingBox.max,Hn.max),this.boundingBox.expandByPoint(Rc),this.boundingBox.expandByPoint(Pc)):(this.boundingBox.expandByPoint(Hn.min),this.boundingBox.expandByPoint(Hn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&$t('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new en);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){$t("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new R,1/0);return}if(t){let n=this.boundingSphere.center;if(Hn.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Ya.setFromBufferAttribute(o),this.morphTargetsRelative?(Rc.addVectors(Hn.min,Ya.min),Pc.addVectors(Hn.max,Ya.max),Hn.expandByPoint(Rc),Hn.expandByPoint(Pc)):(Hn.expandByPoint(Ya.min),Hn.expandByPoint(Ya.max))}Hn.getCenter(n);let i=0;for(let r=0,a=t.count;r<a;r++)bi.fromBufferAttribute(t,r),i=Math.max(i,n.distanceToSquared(bi));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)bi.fromBufferAttribute(o,l),c&&(Rr.fromBufferAttribute(t,l),bi.add(Rr)),i=Math.max(i,n.distanceToSquared(bi))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&$t('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){$t("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,i=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new se(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let P=0;P<n.count;P++)o[P]=new R,c[P]=new R;let h=new R,f=new R,u=new R,d=new ct,p=new ct,v=new ct,m=new R,g=new R;function y(P,E,N){l[P]=l[E]=l[N]=1,h.fromBufferAttribute(n,P),f.fromBufferAttribute(n,E),u.fromBufferAttribute(n,N),d.fromBufferAttribute(r,P),p.fromBufferAttribute(r,E),v.fromBufferAttribute(r,N),f.sub(h),u.sub(h),p.sub(d),v.sub(d);let k=1/(p.x*v.y-v.x*p.y);isFinite(k)&&(m.copy(f).multiplyScalar(v.y).addScaledVector(u,-p.y).multiplyScalar(k),g.copy(u).multiplyScalar(p.x).addScaledVector(f,-v.x).multiplyScalar(k),o[P].add(m),o[E].add(m),o[N].add(m),c[P].add(g),c[E].add(g),c[N].add(g))}let A=this.groups;A.length===0&&(A=[{start:0,count:t.count}]);for(let P=0,E=A.length;P<E;++P){let N=A[P],k=N.start,D=N.count;for(let V=k,H=Math.min(t.count,k+D);V<H;V+=3)y(t.getX(V+0),t.getX(V+1),t.getX(V+2))}let _=new R,T=new R,M=new R,x=new R;function S(P){M.fromBufferAttribute(i,P),x.copy(M);let E=o[P];_.copy(E),_.sub(M.multiplyScalar(M.dot(E))).normalize(),_.lengthSq()===0&&(Math.abs(x.x)<.9?_.set(1,0,0):_.set(0,1,0),_.crossVectors(x,_).normalize()),T.crossVectors(x,E);let k=T.dot(c[P])<0?-1:1;a.setXYZW(P,_.x,_.y,_.z,k)}for(let P=0,E=n.count;P<E;++P)l[P]&&S(P);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new se(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let i=new R,r=new R,a=new R,o=new R,c=new R,l=new R,h=new R,f=new R;if(t)for(let u=0,d=t.count;u<d;u+=3){let p=t.getX(u+0),v=t.getX(u+1),m=t.getX(u+2);i.fromBufferAttribute(e,p),r.fromBufferAttribute(e,v),a.fromBufferAttribute(e,m),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),o.fromBufferAttribute(n,p),c.fromBufferAttribute(n,v),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(p,o.x,o.y,o.z),n.setXYZ(v,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,d=e.count;u<d;u+=3)i.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),f.subVectors(i,r),h.cross(f),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)bi.fromBufferAttribute(t,e),bi.normalize(),t.setXYZ(e,bi.x,bi.y,bi.z)}toNonIndexed(){function t(o,c){let l=o.array,h=o.itemSize,f=o.normalized,u=new l.constructor(c.length*h),d=0,p=0;for(let v=0,m=c.length;v<m;v++){o.isInterleavedBufferAttribute?d=c[v]*o.data.stride+o.offset:d=c[v]*h;for(let g=0;g<h;g++)u[p++]=l[d++]}return new se(u,h,f)}if(this.index===null)return It("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new s,n=this.index.array,i=this.attributes;for(let o in i){let c=i[o],l=t(c,n);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,f=l.length;h<f;h++){let u=l[h],d=t(u,n);c.push(d)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let i={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let f=0,u=l.length;f<u;f++){let d=l[f];h.push(d.toJSON(t.data))}h.length>0&&(i[c]=h,r=!0)}r&&(t.data.morphAttributes=i,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let i=t.attributes;for(let l in i){let h=i[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],f=r[l];for(let u=0,d=f.length;u<d;u++)h.push(f[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,h=a.length;l<h;l++){let f=a[l];this.addGroup(f.start,f.count,f.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},tr=class{constructor(t,e){this.isInterleavedBuffer=!0,this.array=t,this.stride=e,this.count=t!==void 0?t.length/e:0,this.usage=dc,this.updateRanges=[],this.version=0,this.uuid=si()}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.array=new t.array.constructor(t.array),this.count=t.count,this.stride=t.stride,this.usage=t.usage,this}copyAt(t,e,n){t*=this.stride,n*=e.stride;for(let i=0,r=this.stride;i<r;i++)this.array[t+i]=e.array[n+i];return this}set(t,e=0){return this.array.set(t,e),this}clone(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Cp(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=this.array.slice(0).buffer);let n=new this.array.constructor(t.arrayBuffers[e]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(t){return this.onUploadCallback=t,this}toJSON(t){t.arrayBuffers===void 0&&(t.arrayBuffers={});let e=Cp(this.array);t.arrayBuffers[e]===void 0&&(t.arrayBuffers[e]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:e,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Cp(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=si()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var Ln=new R,xs=class s{constructor(t,e,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=t,this.itemSize=e,this.offset=n,this.normalized=i,this._normalizationScale=t!==void 0?Wu(t.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(t){this.data.needsUpdate=t}applyMatrix4(t){for(let e=0,n=this.data.count;e<n;e++)Ln.fromBufferAttribute(this,e),Ln.applyMatrix4(t),this.setXYZ(e,Ln.x,Ln.y,Ln.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ln.fromBufferAttribute(this,e),Ln.applyNormalMatrix(t),this.setXYZ(e,Ln.x,Ln.y,Ln.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ln.fromBufferAttribute(this,e),Ln.transformDirection(t),this.setXYZ(e,Ln.x,Ln.y,Ln.z);return this}getComponent(t,e){let n=this.array[t*this.data.stride+this.offset+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.data.array[t*this.data.stride+this.offset+e]=n,this}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset]=e,this}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+1]=e,this}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+2]=e,this}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.data.array[t*this.data.stride+this.offset+3]=e,this}getX(t){let e=this.data.array[t*this.data.stride+this.offset];return this.normalized&&(e=this._denormalize(e)),e}getY(t){let e=this.data.array[t*this.data.stride+this.offset+1];return this.normalized&&(e=this._denormalize(e)),e}getZ(t){let e=this.data.array[t*this.data.stride+this.offset+2];return this.normalized&&(e=this._denormalize(e)),e}getW(t){let e=this.data.array[t*this.data.stride+this.offset+3];return this.normalized&&(e=this._denormalize(e)),e}setXY(t,e,n){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.data.array[t+0]=e,this.data.array[t+1]=n,this}setXYZ(t,e,n,i){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this}setXYZW(t,e,n,i,r){return t=t*this.data.stride+this.offset,this.normalized&&(e=this._normalize(e),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[t+0]=e,this.data.array[t+1]=n,this.data.array[t+2]=i,this.data.array[t+3]=r,this}clone(t){if(t===void 0){$r("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return new se(new this.array.constructor(e),this.itemSize,this.normalized)}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new s(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(t){if(t===void 0){$r("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let e=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)e.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}else return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.toJSON(t)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):Fd(t,this.data.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):Ud(t,this.data.array)}},Sf=new R,Iv=new R,Lv=new he,Qn=class{constructor(t=new R(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,i){return this.normal.set(t,e,n),this.constant=i,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let i=Sf.subVectors(n,e).cross(Iv.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(i,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let i=t.delta(Sf),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(i,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Lv.getNormalMatrix(t),i=this.coplanarPoint(Sf).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Nv=0,nn=class extends zn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Nv++}),this.uuid=si(),this.name="",this.type="Material",this.blending=hr,this.side=Xn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=wa,this.blendDst=Ta,this.blendEquation=Ni,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Bt(0,0,0),this.blendAlpha=0,this.depthFunc=Ys,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Ed,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=ao,this.stencilZFail=ao,this.stencilZPass=ao,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){It(`Material: parameter '${e}' has value of undefined.`);continue}let i=this[e];if(i===void 0){It(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=i(t.textures),a=i(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Bt().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance===null?1/0:t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new Qn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new ct().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new ct().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let i=e.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}},Kr=class extends nn{constructor(t){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new Bt(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.rotation=t.rotation,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Pr,Za=new R,Ir=new R,Lr=new R,Nr=new ct,Ja=new ct,D0=new Yt,Ic=new R,Ka=new R,Lc=new R,Rp=new ct,bf=new ct,Pp=new ct,Ao=class extends De{constructor(t=new Kr){if(super(),this.isSprite=!0,this.type="Sprite",Pr===void 0){Pr=new ae;let e=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new tr(e,5);Pr.setIndex([0,1,2,0,2,3]),Pr.setAttribute("position",new xs(n,3,0,!1)),Pr.setAttribute("uv",new xs(n,2,3,!1))}this.geometry=Pr,this.material=t,this.center=new ct(.5,.5),this.count=1}intersectsFrustum(t){return t.intersectsSprite(this)}raycast(t,e){t.camera===null&&$t('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),Ir.setFromMatrixScale(this.matrixWorld),D0.copy(t.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(t.camera.matrixWorldInverse,this.matrixWorld),Lr.setFromMatrixPosition(this.modelViewMatrix),t.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&Ir.multiplyScalar(-Lr.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let a=this.center;Nc(Ic.set(-.5,-.5,0),Lr,a,Ir,i,r),Nc(Ka.set(.5,-.5,0),Lr,a,Ir,i,r),Nc(Lc.set(.5,.5,0),Lr,a,Ir,i,r),Rp.set(0,0),bf.set(1,0),Pp.set(1,1);let o=t.ray.intersectTriangle(Ic,Ka,Lc,!1,Za);if(o===null&&(Nc(Ka.set(-.5,.5,0),Lr,a,Ir,i,r),bf.set(0,1),o=t.ray.intersectTriangle(Ic,Lc,Ka,!1,Za),o===null))return;let c=t.ray.origin.distanceTo(Za);c<t.near||c>t.far||e.push({distance:c,point:Za.clone(),uv:vs.getInterpolation(Za,Ic,Ka,Lc,Rp,bf,Pp,new ct),face:null,object:this})}copy(t,e){return super.copy(t,e),t.center!==void 0&&this.center.copy(t.center),this.material=t.material,this.count=t.count,this}toJSON(t){let e=super.toJSON(t);return e.object.center=this.center.toArray(),e.object.count=this.count,e}};function Nc(s,t,e,n,i,r){Nr.subVectors(s,e).addScalar(.5).multiply(n),i!==void 0?(Ja.x=r*Nr.x-i*Nr.y,Ja.y=i*Nr.x+r*Nr.y):Ja.copy(Nr),s.copy(t),s.x+=Ja.x,s.y+=Ja.y,s.applyMatrix4(D0)}var Dc=new R,Ip=new R,Mo=class extends De{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type="LOD",Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(t){super.copy(t,!1);let e=t.levels;for(let n=0,i=e.length;n<i;n++){let r=e[n];this.addLevel(r.object.clone(),r.distance,r.hysteresis)}return this.autoUpdate=t.autoUpdate,this.transition=t.transition,this}addLevel(t,e=0,n=0){e=Math.abs(e);let i=this.levels,r;for(r=0;r<i.length&&!(e<i[r].distance);r++);return i.splice(r,0,{distance:e,hysteresis:n,object:t}),this.add(t),this}removeLevel(t){let e=this.levels;for(let n=0;n<e.length;n++)if(e[n].distance===t){let i=e.splice(n,1);return this.remove(i[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(t){let e=this.levels;if(e.length>0){let n,i;for(n=1,i=e.length;n<i;n++){let r=e[n].distance;if(e[n].object.visible&&this.transition===!1&&(r-=r*e[n].hysteresis),t<r)break}return e[n-1].object}return null}raycast(t,e){if(this.levels.length>0){Dc.setFromMatrixPosition(this.matrixWorld);let i=t.ray.origin.distanceTo(Dc);this.getObjectForDistance(i).raycast(t,e)}}update(t){let e=this.levels;if(e.length>1){Dc.setFromMatrixPosition(t.matrixWorld),Ip.setFromMatrixPosition(this.matrixWorld);let n=Dc.distanceTo(Ip)/t.zoom;e[0].object.visible=!0;let i,r;for(i=1,r=e.length;i<r;i++){let a=e[i].distance;if(e[i].object.visible&&this.transition===!1&&(a-=a*e[i].hysteresis),n>=a)e[i-1].object.visible=!1,e[i].object.visible=!0;else break}if(this._currentLevel=i-1,this._transitionProgress=0,this.transition===!0&&i<r&&e[i].hysteresis>0){let a=e[i].distance,o=a*(1-Math.min(e[i].hysteresis,1));n>o&&(e[i].object.visible=!0,this._transitionProgress=(n-o)/(a-o),i++)}for(;i<r;i++)e[i].object.visible=!1}}toJSON(t){let e=super.toJSON(t);e.object.autoUpdate=this.autoUpdate,e.object.transition=this.transition,e.object.levels=[];let n=this.levels;for(let i=0,r=n.length;i<r;i++){let a=n[i];e.object.levels.push({object:a.object.uuid,distance:a.distance,hysteresis:a.hysteresis})}return e}},Hi=new R,wf=new R,Fc=new R,Uc=new R,$i=class{constructor(t=new R,e=new R(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Hi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Hi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Hi.copy(this.origin).addScaledVector(this.direction,e),Hi.distanceToSquared(t))}distanceSqToSegment(t,e,n,i){wf.copy(t).add(e).multiplyScalar(.5),Fc.copy(e).sub(t).normalize(),Uc.copy(this.origin).sub(wf);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Fc),o=Uc.dot(this.direction),c=-Uc.dot(Fc),l=Uc.lengthSq(),h=Math.abs(1-a*a),f,u,d,p;if(h>0)if(f=a*c-o,u=a*o-c,p=r*h,f>=0)if(u>=-p)if(u<=p){let v=1/h;f*=v,u*=v,d=f*(f+a*u+2*o)+u*(a*f+u+2*c)+l}else u=r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*c)+l;else u=-r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*c)+l;else u<=-p?(f=Math.max(0,-(-a*r+o)),u=f>0?-r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l):u<=p?(f=0,u=Math.min(Math.max(-r,-c),r),d=u*(u+2*c)+l):(f=Math.max(0,-(a*r+o)),u=f>0?r:Math.min(Math.max(-r,-c),r),d=-f*f+u*(u+2*c)+l);else u=a>0?-r:r,f=Math.max(0,-(a*u+o)),d=-f*f+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),i&&i.copy(wf).addScaledVector(Fc,u),d}intersectSphere(t,e){if(t.radius<0)return null;Hi.subVectors(t.center,this.origin);let n=Hi.dot(this.direction),i=Hi.dot(Hi)-n*n,r=t.radius*t.radius;if(i>r)return null;let a=Math.sqrt(r-i),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,i,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,i=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,i=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>i||((r>n||isNaN(n))&&(n=r),(a<i||isNaN(i))&&(i=a),f>=0?(o=(t.min.z-u.z)*f,c=(t.max.z-u.z)*f):(o=(t.max.z-u.z)*f,c=(t.min.z-u.z)*f),n>c||o>i)||((o>n||n!==n)&&(n=o),(c<i||i!==i)&&(i=c),i<0)?null:this.at(n>=0?n:i,e)}intersectsBox(t){return this.intersectBox(t,Hi)!==null}intersectTriangle(t,e,n,i,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,f=t.x-a.x,u=t.y-a.y,d=t.z-a.z,p=e.x-a.x,v=e.y-a.y,m=e.z-a.z,g=n.x-a.x,y=n.y-a.y,A=n.z-a.z,_=Math.abs(c),T=Math.abs(l),M=Math.abs(h),x,S,P,E,N,k,D,V,H,J,F,K;if(_>=T&&_>=M?(P=c,k=f,H=p,K=g,c>=0?(x=l,S=h,E=u,N=d,D=v,V=m,J=y,F=A):(x=h,S=l,E=d,N=u,D=m,V=v,J=A,F=y)):T>=M?(P=l,k=u,H=v,K=y,l>=0?(x=h,S=c,E=d,N=f,D=m,V=p,J=A,F=g):(x=c,S=h,E=f,N=d,D=p,V=m,J=g,F=A)):(P=h,k=d,H=m,K=A,h>=0?(x=c,S=l,E=f,N=u,D=p,V=v,J=g,F=y):(x=l,S=c,E=u,N=f,D=v,V=p,J=y,F=g)),P===0)return null;let j=x/P,B=S/P,q=1/P,W=E-j*k,rt=N-B*k,O=D-j*H,st=V-B*H,ht=J-j*K,Lt=F-B*K,mt=ht*st-Lt*O,Nt=W*Lt-rt*ht,ue=O*rt-st*W;if(i){if(mt<0||Nt<0||ue<0)return null}else if((mt<0||Nt<0||ue<0)&&(mt>0||Nt>0||ue>0))return null;let pt=mt+Nt+ue;if(pt===0)return null;let kt=q*(mt*k+Nt*H+ue*K);return(pt>0?kt<0:kt>0)?null:this.at(kt/pt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ci=class extends nn{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Ea,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},Lp=new Yt,zs=new $i,Oc=new en,Np=new R,Bc=new R,zc=new R,kc=new R,Dp=new R,Fp=new R,Up=new R,Vc=new ct,Gc=new ct,Hc=new ct,Tf=new re,jc=new re,Op=new R,Wc=new R,ve=class extends De{constructor(t=new ae,e=new Ci){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this.count=t.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){return this.getVertexAttribute("position",t,e)}getVertexAttribute(t,e,n){let i=this.geometry,r=i.attributes[t],a=i.morphAttributes[t],o=i.morphTargetsRelative;n.fromBufferAttribute(r,e);let c=this.morphTargetInfluences;if(a&&c){jc.setScalar(0);for(let l=0,h=a.length;l<h;l++){let f=c[l];f!==0&&(Tf.fromBufferAttribute(a[l],e),o?jc.addScaledVector(Tf,f):jc.addScaledVector(Tf.sub(n),f))}n.add(jc)}return n}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Oc.copy(n.boundingSphere),Oc.applyMatrix4(r),zs.copy(t.ray).recast(t.near),!(Oc.containsPoint(zs.origin)===!1&&(zs.intersectSphere(Oc,Np)===null||zs.origin.distanceToSquared(Np)>(t.far-t.near)**2))&&(Lp.copy(r).invert(),zs.copy(t.ray).applyMatrix4(Lp),!(n.boundingBox!==null&&zs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,zs)))}_computeIntersections(t,e,n){let i,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),A=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,T=A;_<T;_+=3){let M=o.getX(_),x=o.getX(_+1),S=o.getX(_+2);i=qc(this,g,t,n,l,h,f,M,x,S),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),v=Math.min(o.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let y=o.getX(m),A=o.getX(m+1),_=o.getX(m+2);i=qc(this,a,t,n,l,h,f,y,A,_),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}else if(c!==void 0)if(Array.isArray(a))for(let p=0,v=u.length;p<v;p++){let m=u[p],g=a[m.materialIndex],y=Math.max(m.start,d.start),A=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let _=y,T=A;_<T;_+=3){let M=_,x=_+1,S=_+2;i=qc(this,g,t,n,l,h,f,M,x,S),i&&(i.faceIndex=Math.floor(_/3),i.face.materialIndex=m.materialIndex,e.push(i))}}else{let p=Math.max(0,d.start),v=Math.min(c.count,d.start+d.count);for(let m=p,g=v;m<g;m+=3){let y=m,A=m+1,_=m+2;i=qc(this,a,t,n,l,h,f,y,A,_),i&&(i.faceIndex=Math.floor(m/3),e.push(i))}}}};function Dv(s,t,e,n,i,r,a,o){let c;if(t.side===Tn?c=n.intersectTriangle(a,r,i,!0,o):c=n.intersectTriangle(i,r,a,t.side===Xn,o),c===null)return null;Wc.copy(o),Wc.applyMatrix4(s.matrixWorld);let l=e.ray.origin.distanceTo(Wc);return l<e.near||l>e.far?null:{distance:l,point:Wc.clone(),object:s}}function qc(s,t,e,n,i,r,a,o,c,l){s.getVertexAttribute("position",o,Bc),s.getVertexAttribute("position",c,zc),s.getVertexAttribute("position",l,kc);let h=Dv(s,t,e,n,Bc,zc,kc,Op);if(h){let f=new R;vs.getBarycoord(Op,Bc,zc,kc,f),i&&(s.getVertexAttribute("uv",o,Vc),s.getVertexAttribute("uv",c,Gc),s.getVertexAttribute("uv",l,Hc),h.uv=new ct().addScaledVector(Vc,f.x).addScaledVector(Gc,f.y).addScaledVector(Hc,f.z)),r&&(s.getVertexAttribute("uv1",o,Vc),s.getVertexAttribute("uv1",c,Gc),s.getVertexAttribute("uv1",l,Hc),h.uv1=new ct().addScaledVector(Vc,f.x).addScaledVector(Gc,f.y).addScaledVector(Hc,f.z)),a&&(s.getVertexAttribute("normal",o,Dp),s.getVertexAttribute("normal",c,Fp),s.getVertexAttribute("normal",l,Up),h.normal=new R().addScaledVector(Dp,f.x).addScaledVector(Fp,f.y).addScaledVector(Up,f.z),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new R,materialIndex:0};vs.getNormal(Bc,zc,kc,u.normal),h.face=u,h.barycoord=f}return h}var Qa=new re,Bp=new re,zp=new re,kp=new re,to=new re,Xc=new R,Ef=new en,Vp=new Yt,Cf=new $i,_s=class extends ve{constructor(t,e){super(t,e),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=vh,this.bindMatrix=new Yt,this.bindMatrixInverse=new Yt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let t=this.geometry;this.boundingBox===null&&(this.boundingBox=new on),this.boundingBox.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Xc),this.boundingBox.expandByPoint(Xc)}computeBoundingSphere(){let t=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new en),this.boundingSphere.makeEmpty();let e=t.getAttribute("position");for(let n=0;n<e.count;n++)this.getVertexPosition(n,Xc),this.boundingSphere.expandByPoint(Xc)}copy(t,e){return super.copy(t,e),this.bindMode=t.bindMode,this.bindMatrix.copy(t.bindMatrix),this.bindMatrixInverse.copy(t.bindMatrixInverse),this.skeleton=t.skeleton,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}raycast(t,e){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Ef.copy(this.boundingSphere),Ef.applyMatrix4(i),t.ray.intersectsSphere(Ef)!==!1&&(Vp.copy(i).invert(),Cf.copy(t.ray).applyMatrix4(Vp),!(this.boundingBox!==null&&Cf.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(t,e,Cf)))}getVertexAttribute(t,e,n){return super.getVertexAttribute(t,e,n),t==="position"?this.applyBoneTransform(e,n):(t==="normal"||t==="tangent")&&(to.set(n.x,n.y,n.z,0),this.applyBoneTransform(e,to),n.x=to.x,n.y=to.y,n.z=to.z),n}bind(t,e){this.skeleton=t,e===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),e=this.matrixWorld),this.bindMatrix.copy(e),this.bindMatrixInverse.copy(e).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let t=new re,e=this.geometry.attributes.skinWeight;for(let n=0,i=e.count;n<i;n++){t.fromBufferAttribute(e,n);let r=1/t.manhattanLength();r!==1/0?t.multiplyScalar(r):t.set(1,0,0,0),e.setXYZW(n,t.x,t.y,t.z,t.w)}}updateMatrixWorld(t){super.updateMatrixWorld(t),this.bindMode===vh?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===Ad?this.bindMatrixInverse.copy(this.bindMatrix).invert():It("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(t,e){let n=this.skeleton,i=this.geometry;Bp.fromBufferAttribute(i.attributes.skinIndex,t),zp.fromBufferAttribute(i.attributes.skinWeight,t),e.isVector4?(Qa.copy(e),e.set(0,0,0,0)):(Qa.set(e.x,e.y,e.z,1),e.set(0,0,0)),Qa.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let a=zp.getComponent(r);if(a!==0){let o=Bp.getComponent(r);kp.copy(Qa).applyMatrix4(n.boneInverses[o]).applyMatrix4(n.bones[o].matrixWorld),e.addScaledVector(kp,a)}}return e.isVector4&&(e.w=Qa.w),e.applyMatrix4(this.bindMatrixInverse)}},ys=class extends De{constructor(){super(),this.isBone=!0,this.type="Bone"}},Xe=class extends $e{constructor(t=null,e=1,n=1,i,r,a,o,c,l=Re,h=Re,f,u){super(null,a,o,c,l,h,i,r,f,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Gp=new Yt,Fv=new Yt,er=class s{constructor(t=[],e=[]){this.uuid=si(),this.bones=t.slice(0),this.boneInverses=e,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let t=this.bones,e=this.boneInverses;if(this.boneMatrices=new Float32Array(t.length*16),e.length===0)this.calculateInverses();else if(t.length!==e.length){It("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Yt)}}calculateInverses(){this.boneInverses.length=0;for(let t=0,e=this.bones.length;t<e;t++){let n=new Yt;this.bones[t]&&n.copy(this.bones[t].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&n.matrixWorld.copy(this.boneInverses[t]).invert()}for(let t=0,e=this.bones.length;t<e;t++){let n=this.bones[t];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let t=this.bones,e=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,a=t.length;r<a;r++){let o=t[r]?t[r].matrixWorld:Fv;Gp.multiplyMatrices(o,e[r]),Gp.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let t=Math.sqrt(this.bones.length*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4);e.set(this.boneMatrices);let n=new Xe(e,t,t,je,ln);return n.needsUpdate=!0,this.boneMatrices=e,this.boneTexture=n,this}getBoneByName(t){for(let e=0,n=this.bones.length;e<n;e++){let i=this.bones[e];if(i.name===t)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(t,e){this.uuid=t.uuid;for(let n=0,i=t.bones.length;n<i;n++){let r=t.bones[n],a=e[r];a===void 0&&(It("Skeleton: No bone found with UUID:",r),a=new ys),this.bones.push(a),this.boneInverses.push(new Yt().fromArray(t.boneInverses[n]))}return this.init(),this}toJSON(){let t={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};t.uuid=this.uuid;let e=this.bones,n=this.boneInverses;for(let i=0,r=e.length;i<r;i++){let a=e[i];t.bones.push(a.uuid);let o=n[i];t.boneInverses.push(o.toArray())}return t}},Yi=class extends se{constructor(t,e,n,i=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Dr=new Yt,Hp=new Yt,$c=[],jp=new on,Uv=new Yt,eo=new ve,no=new en,So=class extends ve{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Yi(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,Uv)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new on),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Dr),jp.copy(t.boundingBox).applyMatrix4(Dr),this.boundingBox.union(jp)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new en),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Dr),no.copy(t.boundingSphere).applyMatrix4(Dr),this.boundingSphere.union(no)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),this.morphTexture=t.morphTexture!==null?t.morphTexture.clone():null,this.instanceColor=t.instanceColor!==null?t.instanceColor.clone():null,this.count=t.count,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this}getColorAt(t,e){return this.instanceColor===null?e.setRGB(1,1,1):e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){return e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,a=t*r+1;for(let o=0;o<n.length;o++)n[o]=i[a+o]}raycast(t,e){let n=this.matrixWorld,i=this.count;if(eo.geometry=this.geometry,eo.material=this.material,eo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),no.copy(this.boundingSphere),no.applyMatrix4(n),t.ray.intersectsSphere(no)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,Dr),Hp.multiplyMatrices(n,Dr),eo.matrixWorld=Hp,eo.raycast(t,$c);for(let a=0,o=$c.length;a<o;a++){let c=$c[a];c.instanceId=r,c.object=this,e.push(c)}$c.length=0}}setColorAt(t,e){return this.instanceColor===null&&(this.instanceColor=new Yi(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3),this}setMatrixAt(t,e){return e.toArray(this.instanceMatrix.array,t*16),this}setMorphAt(t,e){let n=e.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new Xe(new Float32Array(i*this.count),i,this.count,Nl,ln));let r=this.morphTexture.source.data.data,a=0;for(let l=0;l<n.length;l++)a+=n[l];let o=this.geometry.morphTargetsRelative?1:1-a,c=i*t;return r[c]=o,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},ks=new en,Ov=new ct(.5,.5),Yc=new R,Ri=class{constructor(t=new Qn,e=new Qn,n=new Qn,i=new Qn,r=new Qn,a=new Qn){this.planes=[t,e,n,i,r,a]}set(t,e,n,i,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(i),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Bn,n=!1){let i=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],f=r[5],u=r[6],d=r[7],p=r[8],v=r[9],m=r[10],g=r[11],y=r[12],A=r[13],_=r[14],T=r[15];if(i[0].setComponents(l-a,d-h,g-p,T-y).normalize(),i[1].setComponents(l+a,d+h,g+p,T+y).normalize(),i[2].setComponents(l+o,d+f,g+v,T+A).normalize(),i[3].setComponents(l-o,d-f,g-v,T-A).normalize(),n)i[4].setComponents(c,u,m,_).normalize(),i[5].setComponents(l-c,d-u,g-m,T-_).normalize();else if(i[4].setComponents(l-c,d-u,g-m,T-_).normalize(),e===Bn)i[5].setComponents(l+c,d+u,g+m,T+_).normalize();else if(e===ms)i[5].setComponents(c,u,m,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),ks.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),ks.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(ks)}intersectsSprite(t){ks.center.set(0,0,0);let e=Ov.distanceTo(t.center);return ks.radius=.7071067811865476+e,ks.applyMatrix4(t.matrixWorld),this.intersectsSphere(ks)}intersectsSphere(t){let e=this.planes,n=t.center,i=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let i=e[n];if(Yc.x=i.normal.x>0?t.max.x:t.min.x,Yc.y=i.normal.y>0?t.max.y:t.min.y,Yc.z=i.normal.z>0?t.max.z:t.min.z,i.distanceToPoint(Yc)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Wp=new Yt,Qr=class s{constructor(){this.coordinateSystem=Bn,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let i=0;i<e.length;i++){let r=e[i];Wp.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new Ri),n[i].setFromProjectionMatrix(Wp,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let i=0;i<t._count;i++)e[i]===void 0&&(e[i]=new Ri),e[i].copy(n[i]);return this._count=t._count,this}clone(){return new s().copy(this)}};function Bv(s,t){return s-t}function zv(s,t){return s.z-t.z}function kv(s,t){return t.z-s.z}var Hf=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(t,e,n,i){let r=this.pool,a=this.list;this.index>=r.length&&r.push({start:-1,count:-1,z:-1,index:-1});let o=r[this.index];a.push(o),this.index++,o.start=t,o.count=e,o.z=n,o.index=i}reset(){this.list.length=0,this.index=0}},On=new Yt,Vv=new Bt(1,1,1),Gv=new Ri,Hv=new Qr,Zc=new on,wi=new en,Rf=new R,qp=new R,Xp=new R,jv=new R,Pf=new Hf,bn=new ve,Jc=[];function Wv(s,t,e=0){let n=t.itemSize;if(s.isInterleavedBufferAttribute||s.array.constructor!==t.array.constructor){let i=s.count;for(let r=0;r<i;r++)for(let a=0;a<n;a++)t.setComponent(r+e,a,s.getComponent(r,a))}else t.array.set(s.array,e*n);t.needsUpdate=!0}function Ti(s,t){if(s.constructor!==t.constructor){let e=Math.min(s.length,t.length);for(let n=0;n<e;n++)t[n]=s[n]}else{let e=Math.min(s.length,t.length);t.set(new s.constructor(s.buffer,0,e))}}var bo=class extends ve{constructor(t,e,n=e*2,i){super(new ae,i),this.isBatchedMesh=!0,this.perObjectFrustumCulled=!0,this.sortObjects=!0,this.boundingBox=null,this.boundingSphere=null,this.customSort=null,this._instanceInfo=[],this._geometryInfo=[],this._availableInstanceIds=[],this._availableGeometryIds=[],this._nextIndexStart=0,this._nextVertexStart=0,this._geometryCount=0,this._visibilityChanged=!0,this._geometryInitialized=!1,this._maxInstanceCount=t,this._maxVertexCount=e,this._maxIndexCount=n,this._multiDrawCounts=new Int32Array(t),this._multiDrawStarts=new Int32Array(t),this._multiDrawCount=0,this._multiDrawBytesPerElement=1,this._mergedDrawCounts=new Int32Array(t),this._mergedDrawStarts=new Int32Array(t),this._mergedDrawInstanceCounts=new Int32Array(t),this._mergedDrawCount=0,this._matricesTexture=null,this._colorsTexture=null,this._indirectTexture=this._createIndirectTexture(),this._indirectTextures=[],this._previousMatricesTexture=null,this._initMatricesTexture()}get maxInstanceCount(){return this._maxInstanceCount}get instanceCount(){return this._instanceInfo.length-this._availableInstanceIds.length}get unusedVertexCount(){return this._maxVertexCount-this._nextVertexStart}get unusedIndexCount(){return this._maxIndexCount-this._nextIndexStart}_getIndirectTexture(t){if(t===0)return this._indirectTexture;let e=this._indirectTextures,n=e[t-1];return n===void 0&&(n=this._createIndirectTexture(),e[t-1]=n),n}_createIndirectTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Uint32Array(t*t);return new Xe(e,t,t,Ra,Un)}_initMatricesTexture(){let t=Math.sqrt(this._maxInstanceCount*4);t=Math.ceil(t/4)*4,t=Math.max(t,4);let e=new Float32Array(t*t*4),n=new Xe(e,t,t,je,ln);this._matricesTexture=n}_initColorsTexture(){let t=Math.sqrt(this._maxInstanceCount);t=Math.ceil(t);let e=new Float32Array(t*t*4).fill(1),n=new Xe(e,t,t,je,ln);n.colorSpace=ye.workingColorSpace,this._colorsTexture=n}_initializeGeometry(t){let e=this.geometry,n=this._maxVertexCount,i=this._maxIndexCount;if(this._geometryInitialized===!1){for(let r in t.attributes){let a=t.getAttribute(r),{array:o,itemSize:c,normalized:l}=a,h=new o.constructor(n*c),f=new se(h,c,l);e.setAttribute(r,f)}if(t.getIndex()!==null){let r=n>65535?new Uint32Array(i):new Uint16Array(i);e.setIndex(new se(r,1))}this._geometryInitialized=!0}}_validateGeometry(t){let e=this.geometry;if(!!t.getIndex()!=!!e.getIndex())throw new Error('THREE.BatchedMesh: All geometries must consistently have "index".');for(let n in e.attributes){if(!t.hasAttribute(n))throw new Error(`THREE.BatchedMesh: Added geometry missing "${n}". All geometries must have consistent attributes.`);let i=t.getAttribute(n),r=e.getAttribute(n);if(i.itemSize!==r.itemSize||i.normalized!==r.normalized)throw new Error(`THREE.BatchedMesh: Added geometry attribute "${n}" has an inconsistent itemSize or normalized value.`)}}validateInstanceId(t){let e=this._instanceInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid instanceId ${t}. Instance is either out of range or has been deleted.`)}validateGeometryId(t){let e=this._geometryInfo;if(t<0||t>=e.length||e[t].active===!1)throw new Error(`THREE.BatchedMesh: Invalid geometryId ${t}. Geometry is either out of range or has been deleted.`)}setCustomSort(t){return this.customSort=t,this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new on);let t=this.boundingBox,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,On),this.getBoundingBoxAt(r,Zc).applyMatrix4(On),t.union(Zc)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new en);let t=this.boundingSphere,e=this._instanceInfo;t.makeEmpty();for(let n=0,i=e.length;n<i;n++){if(e[n].active===!1)continue;let r=e[n].geometryIndex;this.getMatrixAt(n,On),this.getBoundingSphereAt(r,wi).applyMatrix4(On),t.union(wi)}}addInstance(t){if(this._instanceInfo.length>=this.maxInstanceCount&&this._availableInstanceIds.length===0)throw new Error("THREE.BatchedMesh: Maximum item count reached.");let n={visible:!0,active:!0,geometryIndex:t},i=null;this._availableInstanceIds.length>0?(i=pp(this._availableInstanceIds),this._instanceInfo[i]=n):(i=this._instanceInfo.length,this._instanceInfo.push(n));let r=this._matricesTexture;On.identity().toArray(r.image.data,i*16),r.needsUpdate=!0;let a=this._colorsTexture;return a&&(Vv.toArray(a.image.data,i*4),a.needsUpdate=!0),this._visibilityChanged=!0,i}addGeometry(t,e=-1,n=-1){this._initializeGeometry(t),this._validateGeometry(t);let i={vertexStart:-1,vertexCount:-1,reservedVertexCount:-1,indexStart:-1,indexCount:-1,reservedIndexCount:-1,start:-1,count:-1,boundingBox:null,boundingSphere:null,active:!0},r=this._geometryInfo;i.vertexStart=this._nextVertexStart,i.reservedVertexCount=e===-1?t.getAttribute("position").count:e;let a=t.getIndex();if(a!==null&&(i.indexStart=this._nextIndexStart,i.reservedIndexCount=n===-1?a.count:n),i.indexStart!==-1&&i.indexStart+i.reservedIndexCount>this._maxIndexCount||i.vertexStart+i.reservedVertexCount>this._maxVertexCount)throw new Error("THREE.BatchedMesh: Reserved space request exceeds the maximum buffer size.");let c;return this._availableGeometryIds.length>0?(c=pp(this._availableGeometryIds),r[c]=i):(c=this._geometryCount,this._geometryCount++,r.push(i)),this.setGeometryAt(c,t),this._nextIndexStart=i.indexStart+i.reservedIndexCount,this._nextVertexStart=i.vertexStart+i.reservedVertexCount,c}setGeometryAt(t,e){if(t>=this._geometryCount)throw new Error("THREE.BatchedMesh: Maximum geometry count reached.");this._validateGeometry(e);let n=this.geometry,i=n.getIndex()!==null,r=n.getIndex(),a=e.getIndex(),o=this._geometryInfo[t];if(i&&a.count>o.reservedIndexCount||e.attributes.position.count>o.reservedVertexCount)throw new Error("THREE.BatchedMesh: Reserved space not large enough for provided geometry.");let c=o.vertexStart,l=o.reservedVertexCount;o.vertexCount=e.getAttribute("position").count;for(let h in n.attributes){let f=e.getAttribute(h),u=n.getAttribute(h);Wv(f,u,c);let d=f.itemSize;for(let p=f.count,v=l;p<v;p++){let m=c+p;for(let g=0;g<d;g++)u.setComponent(m,g,0)}u.needsUpdate=!0,u.addUpdateRange(c*d,l*d)}if(i){let h=o.indexStart,f=o.reservedIndexCount;o.indexCount=e.getIndex().count;for(let u=0;u<a.count;u++)r.setX(h+u,c+a.getX(u));for(let u=a.count,d=f;u<d;u++)r.setX(h+u,c);r.needsUpdate=!0,r.addUpdateRange(h,o.reservedIndexCount)}return o.start=i?o.indexStart:o.vertexStart,o.count=i?o.indexCount:o.vertexCount,o.boundingBox=null,e.boundingBox!==null&&(o.boundingBox=e.boundingBox.clone()),o.boundingSphere=null,e.boundingSphere!==null&&(o.boundingSphere=e.boundingSphere.clone()),this._visibilityChanged=!0,t}deleteGeometry(t){let e=this._geometryInfo;if(t>=e.length||e[t].active===!1)return this;let n=this._instanceInfo;for(let i=0,r=n.length;i<r;i++)n[i].active&&n[i].geometryIndex===t&&this.deleteInstance(i);return e[t].active=!1,dp(this._availableGeometryIds,t),this._visibilityChanged=!0,this}deleteInstance(t){return this.validateInstanceId(t),this._instanceInfo[t].active=!1,dp(this._availableInstanceIds,t),this._visibilityChanged=!0,this}optimize(){let t=0,e=0,n=this._geometryInfo,i=n.map((a,o)=>o).sort((a,o)=>n[a].vertexStart-n[o].vertexStart),r=this.geometry;for(let a=0,o=n.length;a<o;a++){let c=i[a],l=n[c];if(l.active!==!1){if(r.index!==null){if(l.indexStart!==e){let{indexStart:h,vertexStart:f,reservedIndexCount:u}=l,d=r.index,p=d.array,v=t-f;for(let m=h;m<h+u;m++)p[m]=p[m]+v;d.array.copyWithin(e,h,h+u),d.addUpdateRange(e,u),d.needsUpdate=!0,l.indexStart=e}e+=l.reservedIndexCount}if(l.vertexStart!==t){let{vertexStart:h,reservedVertexCount:f}=l,u=r.attributes;for(let d in u){let p=u[d],{array:v,itemSize:m}=p;v.copyWithin(t*m,h*m,(h+f)*m),p.addUpdateRange(t*m,f*m),p.needsUpdate=!0}l.vertexStart=t}t+=l.reservedVertexCount,l.start=r.index?l.indexStart:l.vertexStart}}return this._nextIndexStart=e,this._nextVertexStart=t,this._visibilityChanged=!0,this}getBoundingBoxAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingBox===null){let r=new on,a=n.index,o=n.attributes.position;for(let c=i.start,l=i.start+i.count;c<l;c++){let h=c;a&&(h=a.getX(h)),r.expandByPoint(Rf.fromBufferAttribute(o,h))}i.boundingBox=r}return e.copy(i.boundingBox),e}getBoundingSphereAt(t,e){if(t>=this._geometryCount)return null;let n=this.geometry,i=this._geometryInfo[t];if(i.boundingSphere===null){let r=new en;this.getBoundingBoxAt(t,Zc),Zc.getCenter(r.center);let a=n.index,o=n.attributes.position,c=0;for(let l=i.start,h=i.start+i.count;l<h;l++){let f=l;a&&(f=a.getX(f)),Rf.fromBufferAttribute(o,f),c=Math.max(c,r.center.distanceToSquared(Rf))}r.radius=Math.sqrt(c),i.boundingSphere=r}return e.copy(i.boundingSphere),e}setMatrixAt(t,e){this.validateInstanceId(t);let n=this._matricesTexture,i=this._matricesTexture.image.data;return e.toArray(i,t*16),n.needsUpdate=!0,this}getMatrixAt(t,e){return this.validateInstanceId(t),e.fromArray(this._matricesTexture.image.data,t*16)}setColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null&&this._initColorsTexture(),e.toArray(this._colorsTexture.image.data,t*4),this._colorsTexture.needsUpdate=!0,this}getColorAt(t,e){return this.validateInstanceId(t),this._colorsTexture===null?e.isVector4?e.set(1,1,1,1):e.setRGB(1,1,1):e.fromArray(this._colorsTexture.image.data,t*4)}setVisibleAt(t,e){return this.validateInstanceId(t),this._instanceInfo[t].visible===e?this:(this._instanceInfo[t].visible=e,this._visibilityChanged=!0,this)}getVisibleAt(t){return this.validateInstanceId(t),this._instanceInfo[t].visible}setGeometryIdAt(t,e){return this.validateInstanceId(t),this.validateGeometryId(e),this._instanceInfo[t].geometryIndex=e,this._visibilityChanged=!0,this}getGeometryIdAt(t){return this.validateInstanceId(t),this._instanceInfo[t].geometryIndex}getGeometryRangeAt(t,e={}){this.validateGeometryId(t);let n=this._geometryInfo[t];return e.vertexStart=n.vertexStart,e.vertexCount=n.vertexCount,e.reservedVertexCount=n.reservedVertexCount,e.indexStart=n.indexStart,e.indexCount=n.indexCount,e.reservedIndexCount=n.reservedIndexCount,e.start=n.start,e.count=n.count,e}setInstanceCount(t){let e=this._availableInstanceIds,n=this._instanceInfo;for(e.sort(Bv);e[e.length-1]===n.length-1;)n.pop(),e.pop();if(t<n.length)throw new Error(`THREE.BatchedMesh: Instance ids outside the range ${t} are being used. Cannot shrink instance count.`);let i=new Int32Array(t),r=new Int32Array(t);Ti(this._multiDrawCounts,i),Ti(this._multiDrawStarts,r),this._multiDrawCounts=i,this._multiDrawStarts=r;let a=new Int32Array(t),o=new Int32Array(t),c=new Int32Array(t);Ti(this._mergedDrawCounts,a),Ti(this._mergedDrawStarts,o),Ti(this._mergedDrawInstanceCounts,c),this._mergedDrawCounts=a,this._mergedDrawStarts=o,this._mergedDrawInstanceCounts=c,this._maxInstanceCount=t;let l=this._indirectTexture,h=this._matricesTexture,f=this._colorsTexture;l.dispose(),this._indirectTexture=this._createIndirectTexture(),Ti(l.image.data,this._indirectTexture.image.data),this._disposeIndirectTextures(),h.dispose(),this._initMatricesTexture(),Ti(h.image.data,this._matricesTexture.image.data),f&&(f.dispose(),this._initColorsTexture(),Ti(f.image.data,this._colorsTexture.image.data)),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null)}setGeometrySize(t,e){let n=[...this._geometryInfo].filter(o=>o.active);if(Math.max(...n.map(o=>o.vertexStart+o.reservedVertexCount))>t)throw new Error(`THREE.BatchedMesh: Geometry vertex values are being used outside the range ${t}. Cannot shrink further.`);if(this.geometry.index&&Math.max(...n.map(c=>c.indexStart+c.reservedIndexCount))>e)throw new Error(`THREE.BatchedMesh: Geometry index values are being used outside the range ${e}. Cannot shrink further.`);let r=this.geometry;r.dispose(),this._maxVertexCount=t,this._maxIndexCount=e,this._geometryInitialized&&(this._geometryInitialized=!1,this.geometry=new ae,this._initializeGeometry(r));let a=this.geometry;r.index&&Ti(r.index.array,a.index.array);for(let o in r.attributes)Ti(r.attributes[o].array,a.attributes[o].array);this._visibilityChanged=!0}raycast(t,e){let n=this._instanceInfo,i=this._geometryInfo,r=this.matrixWorld,a=this.geometry;if(this.boundingSphere===null&&this.computeBoundingSphere(),wi.copy(this.boundingSphere),wi.applyMatrix4(r),t.ray.intersectsSphere(wi)!==!1){bn.material=this.material,bn.geometry.index=a.index,bn.geometry.attributes=a.attributes,bn.geometry.boundingBox===null&&(bn.geometry.boundingBox=new on),bn.geometry.boundingSphere===null&&(bn.geometry.boundingSphere=new en);for(let o=0,c=n.length;o<c;o++){if(!n[o].visible||!n[o].active)continue;let l=n[o].geometryIndex,h=i[l];bn.geometry.setDrawRange(h.start,h.count),this.getMatrixAt(o,bn.matrixWorld).premultiply(r),this.getBoundingBoxAt(l,bn.geometry.boundingBox),this.getBoundingSphereAt(l,bn.geometry.boundingSphere),bn.raycast(t,Jc);for(let f=0,u=Jc.length;f<u;f++){let d=Jc[f];d.object=this,d.batchId=o,e.push(d)}Jc.length=0}bn.material=null,bn.geometry.index=null,bn.geometry.attributes={},bn.geometry.setDrawRange(0,1/0)}}copy(t,e){return super.copy(t,e),this.geometry=t.geometry.clone(),this.perObjectFrustumCulled=t.perObjectFrustumCulled,this.sortObjects=t.sortObjects,this.boundingBox=t.boundingBox!==null?t.boundingBox.clone():null,this.boundingSphere=t.boundingSphere!==null?t.boundingSphere.clone():null,this.customSort=t.customSort,this._geometryInfo=t._geometryInfo.map(n=>({...n,boundingBox:n.boundingBox!==null?n.boundingBox.clone():null,boundingSphere:n.boundingSphere!==null?n.boundingSphere.clone():null})),this._instanceInfo=t._instanceInfo.map(n=>({...n})),this._availableInstanceIds=t._availableInstanceIds.slice(),this._availableGeometryIds=t._availableGeometryIds.slice(),this._nextIndexStart=t._nextIndexStart,this._nextVertexStart=t._nextVertexStart,this._geometryCount=t._geometryCount,this._visibilityChanged=!0,this._maxInstanceCount=t._maxInstanceCount,this._maxVertexCount=t._maxVertexCount,this._maxIndexCount=t._maxIndexCount,this._geometryInitialized=t._geometryInitialized,this._multiDrawCounts=t._multiDrawCounts.slice(),this._multiDrawStarts=t._multiDrawStarts.slice(),this._multiDrawBytesPerElement=t._multiDrawBytesPerElement,this._mergedDrawCounts=t._mergedDrawCounts.slice(),this._mergedDrawStarts=t._mergedDrawStarts.slice(),this._mergedDrawInstanceCounts=t._mergedDrawInstanceCounts.slice(),this._multiDrawCount=t._multiDrawCount,this._mergedDrawCount=t._mergedDrawCount,this._indirectTexture=t._indirectTexture.clone(),this._indirectTexture.image.data=this._indirectTexture.image.data.slice(),this._matricesTexture=t._matricesTexture.clone(),this._matricesTexture.image.data=this._matricesTexture.image.data.slice(),t._colorsTexture!==null?(this._colorsTexture=t._colorsTexture.clone(),this._colorsTexture.image.data=this._colorsTexture.image.data.slice()):this._colorsTexture=null,this}dispose(){super.dispose(),this.geometry.dispose(),this._matricesTexture.dispose(),this._matricesTexture=null,this._indirectTexture.dispose(),this._indirectTexture=null,this._colorsTexture!==null&&(this._colorsTexture.dispose(),this._colorsTexture=null),this._previousMatricesTexture!==null&&(this._previousMatricesTexture.dispose(),this._previousMatricesTexture=null),this._disposeIndirectTextures()}_disposeIndirectTextures(){for(let t of this._indirectTextures)t!==void 0&&t.dispose();this._indirectTextures=[]}_updateDrawParameters(t,e,n,i="multiDraw",r=this._indirectTexture){if(!this._visibilityChanged&&!this.perObjectFrustumCulled&&!this.sortObjects)return;let a=e.getIndex(),o=a===null?1:a.array.BYTES_PER_ELEMENT,c=1;n.wireframe&&(c=2,o=e.attributes.position.count>65535?4:2);let l=this._instanceInfo,h=this._multiDrawStarts,f=this._multiDrawCounts,u=this._mergedDrawStarts,d=this._mergedDrawCounts,p=this._mergedDrawInstanceCounts,v=this._geometryInfo,m=this.perObjectFrustumCulled,g=r.image.data,y=t.isArrayCamera?Hv:Gv;m&&(t.isArrayCamera?y.setFromArrayCamera(t):(On.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse).multiply(this.matrixWorld),y.setFromProjectionMatrix(On,t.coordinateSystem,t.reversedDepth)));let A=0,_=0;if(this.sortObjects){On.copy(this.matrixWorld).invert(),qp.setFromMatrixPosition(t.matrixWorld).applyMatrix4(On),Xp.set(0,0,-1).transformDirection(t.matrixWorld).transformDirection(On);for(let x=0,S=l.length;x<S;x++)if(l[x].visible&&l[x].active){let P=l[x].geometryIndex;this.getMatrixAt(x,On),this.getBoundingSphereAt(P,wi).applyMatrix4(On);let E=!1;if(m&&(E=!y.intersectsSphere(wi)),!E){let N=v[P],k=jv.subVectors(wi.center,qp).dot(Xp);Pf.push(N.start,N.count,k,x)}}let T=Pf.list,M=this.customSort;M===null?T.sort(n.transparent?kv:zv):M.call(this,T,t);for(let x=0,S=T.length;x<S;x++){let P=T[x],E=P.start*o*c,N=P.count*c;i==="merged"?_>0&&u[_-1]===E&&d[_-1]===N?p[_-1]++:(u[_]=E,d[_]=N,p[_]=1,_++):(h[A]=E,f[A]=N),g[A]=P.index,A++}Pf.reset()}else for(let T=0,M=l.length;T<M;T++)if(l[T].visible&&l[T].active){let x=l[T].geometryIndex,S=!1;if(m&&(this.getMatrixAt(T,On),this.getBoundingSphereAt(x,wi).applyMatrix4(On),S=!y.intersectsSphere(wi)),!S){let P=v[x],E=P.start*o*c,N=P.count*c;i==="merged"?_>0&&u[_-1]===E&&d[_-1]===N?p[_-1]++:(u[_]=E,d[_]=N,p[_]=1,_++):(h[A]=E,f[A]=N),g[A]=T,A++}}r.needsUpdate=!0,this._multiDrawCount=A,this._mergedDrawCount=_,this._multiDrawBytesPerElement=o,this._visibilityChanged=!1}onBeforeRender(t,e,n,i,r){t.isWebGPURenderer===!0?(this._visibilityChanged||this.perObjectFrustumCulled||this.sortObjects)&&(this._indirectTexture.needsUpdate=!0):this._updateDrawParameters(n,i,r)}onBeforeShadow(t,e,n,i,r,a){t.isWebGPURenderer!==!0&&this._updateDrawParameters(i,r,a)}},dn=class extends nn{constructor(t){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Bt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},Ch=new R,Rh=new R,$p=new Yt,io=new $i,Kc=new en,If=new R,Yp=new R,gi=class extends De{constructor(t=new ae,e=new dn){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let i=1,r=e.count;i<r;i++)Ch.fromBufferAttribute(e,i-1),Rh.fromBufferAttribute(e,i),n[i]=n[i-1],n[i]+=Ch.distanceTo(Rh);t.setAttribute("lineDistance",new Gt(n,1))}else It("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Kc.copy(n.boundingSphere),Kc.applyMatrix4(i),Kc.radius+=r,t.ray.intersectsSphere(Kc)===!1)return;$p.copy(i).invert(),io.copy(t.ray).applyMatrix4($p);let o=r/i.getMaxScaleOnAxis(),c=o*o,l=this.isLineSegments?2:1,h=n.index,u=n.attributes.position;if(h!==null){let d=Math.max(0,a.start),p=Math.min(h.count,a.start+a.count);for(let v=d,m=p-1;v<m;v+=l){let g=h.getX(v),y=h.getX(v+1),A=Qc(this,t,io,c,g,y,v);A&&e.push(A)}if(this.isLineLoop){let v=h.getX(p-1),m=h.getX(d),g=Qc(this,t,io,c,v,m,p-1);g&&e.push(g)}}else{let d=Math.max(0,a.start),p=Math.min(u.count,a.start+a.count);for(let v=d,m=p-1;v<m;v+=l){let g=Qc(this,t,io,c,v,v+1,v);g&&e.push(g)}if(this.isLineLoop){let v=Qc(this,t,io,c,p-1,d,p-1);v&&e.push(v)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Qc(s,t,e,n,i,r,a){let o=s.geometry.attributes.position;if(Ch.fromBufferAttribute(o,i),Rh.fromBufferAttribute(o,r),e.distanceSqToSegment(Ch,Rh,If,Yp)>n)return;If.applyMatrix4(s.matrixWorld);let l=t.ray.origin.distanceTo(If);if(!(l<t.near||l>t.far))return{distance:l,point:Yp.clone().applyMatrix4(s.matrixWorld),index:a,face:null,faceIndex:null,barycoord:null,object:s}}var Zp=new R,Jp=new R,qn=class extends gi{constructor(t,e){super(t,e),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[];for(let i=0,r=e.count;i<r;i+=2)Zp.fromBufferAttribute(e,i),Jp.fromBufferAttribute(e,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+Zp.distanceTo(Jp);t.setAttribute("lineDistance",new Gt(n,1))}else It("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},wo=class extends gi{constructor(t,e){super(t,e),this.isLineLoop=!0,this.type="LineLoop"}},ta=class extends nn{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Bt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},Kp=new Yt,jf=new $i,th=new en,eh=new R,To=class extends De{constructor(t=new ae,e=new ta){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,i=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),th.copy(n.boundingSphere),th.applyMatrix4(i),th.radius+=r,t.ray.intersectsSphere(th)===!1)return;Kp.copy(i).invert(),jf.copy(t.ray).applyMatrix4(Kp);let o=r/i.getMaxScaleOnAxis(),c=o*o,l=n.index,f=n.attributes.position;if(l!==null){let u=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let p=u,v=d;p<v;p++){let m=l.getX(p);eh.fromBufferAttribute(f,m),Qp(eh,m,c,i,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(f.count,a.start+a.count);for(let p=u,v=d;p<v;p++)eh.fromBufferAttribute(f,p),Qp(eh,p,c,i,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let i=e[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=i.length;r<a;r++){let o=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Qp(s,t,e,n,i,r,a){let o=jf.distanceSqToPoint(s);if(o<e){let c=new R;jf.closestPointToPoint(s,c),c.applyMatrix4(n);let l=i.ray.origin.distanceTo(c);if(l<i.near||l>i.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var Eo=class extends $e{constructor(t,e,n,i,r=Ae,a=Ae,o,c,l){super(t,e,n,i,r,a,o,c,l),this.isVideoTexture=!0,this.generateMipmaps=!1,this._requestVideoFrameCallbackId=0;let h=this;function f(){h.needsUpdate=!0,h._requestVideoFrameCallbackId=t.requestVideoFrameCallback(f)}"requestVideoFrameCallback"in t&&(this._requestVideoFrameCallbackId=t.requestVideoFrameCallback(f))}clone(){return new this.constructor(this.image).copy(this)}update(){let t=this.image;"requestVideoFrameCallback"in t===!1&&t.readyState>=t.HAVE_CURRENT_DATA&&(this.needsUpdate=!0)}dispose(){this._requestVideoFrameCallbackId!==0&&(this.source.data.cancelVideoFrameCallback(this._requestVideoFrameCallbackId),this._requestVideoFrameCallbackId=0),super.dispose()}},Ph=class extends Eo{constructor(t,e,n,i,r,a,o,c){super({},t,e,n,i,r,a,o,c),this.isVideoFrameTexture=!0}update(){}clone(){return new this.constructor().copy(this)}setFrame(t){this.image=t,this.needsUpdate=!0}},Ih=class extends $e{constructor(t,e){super({width:t,height:e}),this.isFramebufferTexture=!0,this.magFilter=Re,this.minFilter=Re,this.generateMipmaps=!1,this.needsUpdate=!0}copy(t){return super.copy(t),this.source=new jn(Object.assign({},t.image)),this}},nr=class extends $e{constructor(t=[],e,n,i,r,a,o,c,l,h,f,u){super(null,a,o,c,l,h,i,r,f,u),this.isCompressedTexture=!0,this.image={width:e,height:n},this.mipmaps=t,this.flipY=!1,this.generateMipmaps=!1}},Lh=class extends nr{constructor(t,e,n,i,r,a){super(t,e,n,r,a),this.isCompressedArrayTexture=!0,this.image.depth=i,this.wrapR=Dn,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}},Nh=class extends nr{constructor(t,e,n){super(void 0,t[0].width,t[0].height,e,n,ii),this.isCompressedCubeTexture=!0,this.isCubeTexture=!0,this.image=t}},As=class extends $e{constructor(t=[],e=ii,n,i,r,a,o,c,l,h){super(t,e,n,i,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},Dh=class extends $e{constructor(t,e,n,i,r,a,o,c,l){super(t,e,n,i,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},Fh=class extends $e{constructor(t,e,n,i,r,a,o,c,l){super(t,e,n,i,r,a,o,c,l),this.isHTMLTexture=!0,this.generateMipmaps=!1,this.needsUpdate=!0;let h=t?t.parentNode:null;h!==null&&"requestPaint"in h&&(h.onpaint=()=>{this.needsUpdate=!0},h.requestPaint())}dispose(){let t=this.image?this.image.parentNode:null;t!==null&&"onpaint"in t&&(t.onpaint=null),super.dispose()}},ei=class extends $e{constructor(t,e,n=Un,i,r,a,o=Re,c=Re,l,h=pi,f=1){if(h!==pi&&h!==xi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:f};super(u,i,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new jn(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},ea=class extends ei{constructor(t,e=Un,n=ii,i,r,a=Re,o=Re,c,l=pi){let h={width:t,height:t,depth:1},f=[h,h,h,h,h,h];super(t,t,e,n,i,r,a,o,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},na=class extends $e{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Ms=class s extends ae{constructor(t=1,e=1,n=1,i=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:i,heightSegments:r,depthSegments:a};let o=this;i=Math.floor(i),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],f=[],u=0,d=0;p("z","y","x",-1,-1,n,e,t,a,r,0),p("z","y","x",1,-1,n,e,-t,a,r,1),p("x","z","y",1,1,t,n,e,i,a,2),p("x","z","y",1,-1,t,n,-e,i,a,3),p("x","y","z",1,-1,t,e,n,i,r,4),p("x","y","z",-1,-1,t,e,-n,i,r,5),this.setIndex(c),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2));function p(v,m,g,y,A,_,T,M,x,S,P){let E=_/x,N=T/S,k=_/2,D=T/2,V=M/2,H=x+1,J=S+1,F=0,K=0,j=new R;for(let B=0;B<J;B++){let q=B*N-D;for(let W=0;W<H;W++){let rt=W*E-k;j[v]=rt*y,j[m]=q*A,j[g]=V,l.push(j.x,j.y,j.z),j[v]=0,j[m]=0,j[g]=M>0?1:-1,h.push(j.x,j.y,j.z),f.push(W/x),f.push(1-B/S),F+=1}}for(let B=0;B<S;B++)for(let q=0;q<x;q++){let W=u+q+H*B,rt=u+q+H*(B+1),O=u+(q+1)+H*(B+1),st=u+(q+1)+H*B;c.push(W,rt,st),c.push(rt,O,st),K+=6}o.addGroup(d,K,P),d+=K,u+=F}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Co=class s extends ae{constructor(t=1,e=1,n=4,i=8,r=1){super(),this.type="CapsuleGeometry",this.parameters={radius:t,height:e,capSegments:n,radialSegments:i,heightSegments:r},e=Math.max(0,e),n=Math.max(1,Math.floor(n)),i=Math.max(3,Math.floor(i)),r=Math.max(1,Math.floor(r));let a=[],o=[],c=[],l=[],h=e/2,f=Math.PI/2*t,u=e,d=2*f+u,p=n*2+r,v=i+1,m=new R,g=new R;for(let y=0;y<=p;y++){let A=0,_=0,T=0,M=0;if(y<=n){let P=y/n,E=P*Math.PI/2;_=-h-t*Math.cos(E),T=t*Math.sin(E),M=-t*Math.cos(E),A=P*f}else if(y<=n+r){let P=(y-n)/r;_=-h+P*e,T=t,M=0,A=f+P*u}else{let P=(y-n-r)/n,E=P*Math.PI/2;_=h+t*Math.sin(E),T=t*Math.cos(E),M=t*Math.sin(E),A=f+u+P*f}let x=Math.max(0,Math.min(1,A/d)),S=0;y===0?S=-.5/i:y===p&&(S=.5/i);for(let P=0;P<=i;P++){let E=P/i,N=E*Math.PI*2,k=Math.sin(N),D=Math.cos(N);g.x=-T*D,g.y=_,g.z=T*k,o.push(g.x,g.y,g.z),m.set(-T*D,M,T*k),m.normalize(),c.push(m.x,m.y,m.z),l.push(E+S,x)}if(y>0){let P=(y-1)*v;for(let E=0;E<i;E++){let N=P+E,k=P+E+1,D=y*v+E,V=y*v+E+1;a.push(N,k,D),a.push(k,V,D)}}}this.setIndex(a),this.setAttribute("position",new Gt(o,3)),this.setAttribute("normal",new Gt(c,3)),this.setAttribute("uv",new Gt(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.height,t.capSegments,t.radialSegments,t.heightSegments)}},Ro=class s extends ae{constructor(t=1,e=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:i},e=Math.max(3,e);let r=[],a=[],o=[],c=[],l=new R,h=new ct;a.push(0,0,0),o.push(0,0,1),c.push(.5,.5);for(let f=0,u=3;f<=e;f++,u+=3){let d=n+f/e*i;l.x=t*Math.cos(d),l.y=t*Math.sin(d),a.push(l.x,l.y,l.z),o.push(0,0,1),h.x=(a[u]/t+1)/2,h.y=(a[u+1]/t+1)/2,c.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Gt(a,3)),this.setAttribute("normal",new Gt(o,3)),this.setAttribute("uv",new Gt(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ia=class s extends ae{constructor(t=1,e=1,n=1,i=32,r=1,a=!1,o=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:i,heightSegments:r,openEnded:a,thetaStart:o,thetaLength:c};let l=this;i=Math.floor(i),r=Math.floor(r);let h=[],f=[],u=[],d=[],p=0,v=[],m=n/2,g=0;y(),a===!1&&(t>0&&A(!0),e>0&&A(!1)),this.setIndex(h),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(d,2));function y(){let _=new R,T=new R,M=0,x=(e-t)/n;for(let S=0;S<=r;S++){let P=[],E=S/r,N=E*(e-t)+t;for(let k=0;k<=i;k++){let D=k/i,V=D*c+o,H=Math.sin(V),J=Math.cos(V);T.x=N*H,T.y=-E*n+m,T.z=N*J,f.push(T.x,T.y,T.z),_.set(H,x,J).normalize(),u.push(_.x,_.y,_.z),d.push(D,1-E),P.push(p++)}v.push(P)}for(let S=0;S<i;S++)for(let P=0;P<r;P++){let E=v[P][S],N=v[P+1][S],k=v[P+1][S+1],D=v[P][S+1];(t>0||P!==0)&&(h.push(E,N,D),M+=3),(e>0||P!==r-1)&&(h.push(N,k,D),M+=3)}l.addGroup(g,M,0),g+=M}function A(_){let T=p,M=new ct,x=new R,S=0,P=_===!0?t:e,E=_===!0?1:-1;for(let k=1;k<=i;k++)f.push(0,m*E,0),u.push(0,E,0),d.push(.5,.5),p++;let N=p;for(let k=0;k<=i;k++){let V=k/i*c+o,H=Math.cos(V),J=Math.sin(V);x.x=P*J,x.y=m*E,x.z=P*H,f.push(x.x,x.y,x.z),u.push(0,E,0),M.x=H*.5+.5,M.y=J*.5*E+.5,d.push(M.x,M.y),p++}for(let k=0;k<i;k++){let D=T+k,V=N+k;_===!0?h.push(V,V+1,D):h.push(V+1,V,D),S+=3}l.addGroup(g,S,_===!0?1:2),g+=S}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},sa=class s extends ia{constructor(t=1,e=1,n=32,i=1,r=!1,a=0,o=Math.PI*2){super(0,t,e,n,i,r,a,o),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:a,thetaLength:o}}static fromJSON(t){return new s(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Zi=class s extends ae{constructor(t=[],e=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:i};let r=[],a=[];o(i),l(n),h(),this.setAttribute("position",new Gt(r,3)),this.setAttribute("normal",new Gt(r.slice(),3)),this.setAttribute("uv",new Gt(a,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function o(y){let A=new R,_=new R,T=new R;for(let M=0;M<e.length;M+=3)d(e[M+0],A),d(e[M+1],_),d(e[M+2],T),c(A,_,T,y)}function c(y,A,_,T){let M=T+1,x=[];for(let S=0;S<=M;S++){x[S]=[];let P=y.clone().lerp(_,S/M),E=A.clone().lerp(_,S/M),N=M-S;for(let k=0;k<=N;k++)k===0&&S===M?x[S][k]=P:x[S][k]=P.clone().lerp(E,k/N)}for(let S=0;S<M;S++)for(let P=0;P<2*(M-S)-1;P++){let E=Math.floor(P/2);P%2===0?(u(x[S][E+1]),u(x[S+1][E]),u(x[S][E])):(u(x[S][E+1]),u(x[S+1][E+1]),u(x[S+1][E]))}}function l(y){let A=new R;for(let _=0;_<r.length;_+=3)A.x=r[_+0],A.y=r[_+1],A.z=r[_+2],A.normalize().multiplyScalar(y),r[_+0]=A.x,r[_+1]=A.y,r[_+2]=A.z}function h(){let y=new R;for(let A=0;A<r.length;A+=3){y.x=r[A+0],y.y=r[A+1],y.z=r[A+2];let _=m(y)/2/Math.PI+.5,T=g(y)/Math.PI+.5;a.push(_,1-T)}p(),f()}function f(){for(let y=0;y<a.length;y+=6){let A=a[y+0],_=a[y+2],T=a[y+4],M=Math.max(A,_,T),x=Math.min(A,_,T);M>.9&&x<.1&&(A<.2&&(a[y+0]+=1),_<.2&&(a[y+2]+=1),T<.2&&(a[y+4]+=1))}}function u(y){r.push(y.x,y.y,y.z)}function d(y,A){let _=y*3;A.x=t[_+0],A.y=t[_+1],A.z=t[_+2]}function p(){let y=new R,A=new R,_=new R,T=new R,M=new ct,x=new ct,S=new ct;for(let P=0,E=0;P<r.length;P+=9,E+=6){y.set(r[P+0],r[P+1],r[P+2]),A.set(r[P+3],r[P+4],r[P+5]),_.set(r[P+6],r[P+7],r[P+8]),M.set(a[E+0],a[E+1]),x.set(a[E+2],a[E+3]),S.set(a[E+4],a[E+5]),T.copy(y).add(A).add(_).divideScalar(3);let N=m(T);v(M,E+0,y,N),v(x,E+2,A,N),v(S,E+4,_,N)}}function v(y,A,_,T){T<0&&y.x===1&&(a[A]=y.x-1),_.x===0&&_.z===0&&(a[A]=T/2/Math.PI+.5)}function m(y){return Math.atan2(y.z,-y.x)}function g(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.vertices,t.indices,t.radius,t.detail)}},Po=class s extends Zi{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],a=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,a,t,e),this.type="DodecahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},nh=new R,ih=new R,Lf=new R,sh=new vs,Io=class extends ae{constructor(t=null,e=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:t,thresholdAngle:e},t!==null){let i=Math.pow(10,4),r=Math.cos(Xs*e),a=t.getIndex(),o=t.getAttribute("position"),c=a?a.count:o.count,l=[0,0,0],h=["a","b","c"],f=new Array(3),u=new Map,d=[];for(let p=0;p<c;p+=3){a?(l[0]=a.getX(p),l[1]=a.getX(p+1),l[2]=a.getX(p+2)):(l[0]=p,l[1]=p+1,l[2]=p+2);let{a:v,b:m,c:g}=sh;if(v.fromBufferAttribute(o,l[0]),m.fromBufferAttribute(o,l[1]),g.fromBufferAttribute(o,l[2]),sh.getNormal(Lf),f[0]=`${Math.round(v.x*i)},${Math.round(v.y*i)},${Math.round(v.z*i)}`,f[1]=`${Math.round(m.x*i)},${Math.round(m.y*i)},${Math.round(m.z*i)}`,f[2]=`${Math.round(g.x*i)},${Math.round(g.y*i)},${Math.round(g.z*i)}`,!(f[0]===f[1]||f[1]===f[2]||f[2]===f[0]))for(let y=0;y<3;y++){let A=(y+1)%3,_=f[y],T=f[A],M=sh[h[y]],x=sh[h[A]],S=`${_}_${T}`,P=`${T}_${_}`,E=u.get(P);E?(Lf.dot(E.normal)<=r&&(d.push(M.x,M.y,M.z),d.push(x.x,x.y,x.z)),u.set(P,null)):u.has(S)||u.set(S,{index0:l[y],index1:l[A],normal:Lf.clone()})}}for(let p of u.values())if(p){let{index0:v,index1:m}=p;nh.fromBufferAttribute(o,v),ih.fromBufferAttribute(o,m),d.push(nh.x,nh.y,nh.z),d.push(ih.x,ih.y,ih.z)}this.setAttribute("position",new Gt(d,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}},Vn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){It("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,i=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(i),e.push(r),i=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),i=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(i=Math.floor(o+(c-o)/2),l=n[i]-a,l<0)o=i+1;else if(l>0)c=i-1;else{c=i;break}if(i=c,n[i]===a)return i/(r-1);let h=n[i],u=n[i+1]-h,d=(a-h)/u;return(i+d)/(r-1)}getTangent(t,e){let i=t-1e-4,r=t+1e-4;i<0&&(i=0),r>1&&(r=1);let a=this.getPoint(i),o=this.getPoint(r),c=e||(a.isVector2?new ct:new R);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new R,i=[],r=[],a=[],o=new R,c=new Yt;for(let d=0;d<=t;d++){let p=d/t;i[d]=this.getTangentAt(p,new R)}r[0]=new R,a[0]=new R;let l=Number.MAX_VALUE,h=Math.abs(i[0].x),f=Math.abs(i[0].y),u=Math.abs(i[0].z);h<=l&&(l=h,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],o),a[0].crossVectors(i[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(i[d-1],i[d]),o.length()>Number.EPSILON){o.normalize();let p=Math.acos(oe(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(o,p))}a[d].crossVectors(i[d],r[d])}if(e===!0){let d=Math.acos(oe(r[0].dot(r[t]),-1,1));d/=t,i[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(i[p],d*p)),a[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}},ir=class extends Vn{constructor(t=0,e=0,n=1,i=1,r=0,a=Math.PI*2,o=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=a,this.aClockwise=o,this.aRotation=c}getPoint(t,e=new ct){let n=e,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,a=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(a?r=0:r=i),this.aClockwise===!0&&!a&&(r===i?r=-i:r=r-i);let o=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(o),l=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),u=c-this.aX,d=l-this.aY;c=u*h-d*f+this.aX,l=u*f+d*h+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Lo=class extends ir{constructor(t,e,n,i,r,a){super(t,e,n,n,i,r,a),this.isArcCurve=!0,this.type="ArcCurve"}};function Od(){let s=0,t=0,e=0,n=0;function i(r,a,o,c){s=r,t=o,e=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){i(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,f){let u=(a-r)/l-(o-r)/(l+h)+(o-a)/h,d=(o-a)/h-(c-a)/(h+f)+(c-o)/f;u*=h,d*=h,i(a,o,u,d)},calc:function(r){let a=r*r,o=a*r;return s+t*r+e*a+n*o}}}var tm=new R,em=new R,Nf=new Od,Df=new Od,Ff=new Od,No=class extends Vn{constructor(t=[],e=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=i}getPoint(t,e=new R){let n=e,i=this.points,r=i.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=i[(o-1)%r]:(em.subVectors(i[0],i[1]).add(i[0]),l=em);let f=i[o%r],u=i[(o+1)%r];if(this.closed||o+2<r?h=i[(o+2)%r]:(tm.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=tm),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(f),d),v=Math.pow(f.distanceToSquared(u),d),m=Math.pow(u.distanceToSquared(h),d);v<1e-4&&(v=1),p<1e-4&&(p=v),m<1e-4&&(m=v),Nf.initNonuniformCatmullRom(l.x,f.x,u.x,h.x,p,v,m),Df.initNonuniformCatmullRom(l.y,f.y,u.y,h.y,p,v,m),Ff.initNonuniformCatmullRom(l.z,f.z,u.z,h.z,p,v,m)}else this.curveType==="catmullrom"&&(Nf.initCatmullRom(l.x,f.x,u.x,h.x,this.tension),Df.initCatmullRom(l.y,f.y,u.y,h.y,this.tension),Ff.initCatmullRom(l.z,f.z,u.z,h.z,this.tension));return n.set(Nf.calc(c),Df.calc(c),Ff.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new R().fromArray(i))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function nm(s,t,e,n,i){let r=(n-t)*.5,a=(i-e)*.5,o=s*s,c=s*o;return(2*e-2*n+r+a)*c+(-3*e+3*n-2*r-a)*o+r*s+e}function qv(s,t){let e=1-s;return e*e*t}function Xv(s,t){return 2*(1-s)*s*t}function $v(s,t){return s*s*t}function lo(s,t,e,n){return qv(s,t)+Xv(s,e)+$v(s,n)}function Yv(s,t){let e=1-s;return e*e*e*t}function Zv(s,t){let e=1-s;return 3*e*e*s*t}function Jv(s,t){return 3*(1-s)*s*s*t}function Kv(s,t){return s*s*s*t}function co(s,t,e,n,i){return Yv(s,t)+Zv(s,e)+Jv(s,n)+Kv(s,i)}var ra=class extends Vn{constructor(t=new ct,e=new ct,n=new ct,i=new ct){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new ct){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(co(t,i.x,r.x,a.x,o.x),co(t,i.y,r.y,a.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Do=class extends Vn{constructor(t=new R,e=new R,n=new R,i=new R){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=i}getPoint(t,e=new R){let n=e,i=this.v0,r=this.v1,a=this.v2,o=this.v3;return n.set(co(t,i.x,r.x,a.x,o.x),co(t,i.y,r.y,a.y,o.y),co(t,i.z,r.z,a.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},aa=class extends Vn{constructor(t=new ct,e=new ct){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new ct){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new ct){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Fo=class extends Vn{constructor(t=new R,e=new R){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new R){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new R){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},oa=class extends Vn{constructor(t=new ct,e=new ct,n=new ct){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new ct){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(lo(t,i.x,r.x,a.x),lo(t,i.y,r.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},la=class extends Vn{constructor(t=new R,e=new R,n=new R){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new R){let n=e,i=this.v0,r=this.v1,a=this.v2;return n.set(lo(t,i.x,r.x,a.x),lo(t,i.y,r.y,a.y),lo(t,i.z,r.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ca=class extends Vn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new ct){let n=e,i=this.points,r=(i.length-1)*t,a=Math.floor(r),o=r-a,c=i[a===0?a:a-1],l=i[a],h=i[a>i.length-2?i.length-1:a+1],f=i[a>i.length-3?i.length-1:a+2];return n.set(nm(o,c.x,l.x,h.x,f.x),nm(o,c.y,l.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let i=this.points[e];t.points.push(i.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let i=t.points[e];this.points.push(new ct().fromArray(i))}return this}},Uh=Object.freeze({__proto__:null,ArcCurve:Lo,CatmullRomCurve3:No,CubicBezierCurve:ra,CubicBezierCurve3:Do,EllipseCurve:ir,LineCurve:aa,LineCurve3:Fo,QuadraticBezierCurve:oa,QuadraticBezierCurve3:la,SplineCurve:ca}),Uo=class extends Vn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Uh[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let a=i[r]-n,o=this.curves[r],c=o.getLength(),l=c===0?0:1-a/c;return o.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,i=this.curves.length;n<i;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let i=0,r=this.curves;i<r.length;i++){let a=r[i],o=a.isEllipseCurve?t*2:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?t*a.points.length:t,c=a.getPoints(o);for(let l=0;l<c.length;l++){let h=c[l];n&&n.equals(h)||(e.push(h),n=h)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(i.clone())}return this.autoClose=t.autoClose,this.cacheLengths=null,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let i=this.curves[e];t.curves.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let i=t.curves[e];this.curves.push(new Uh[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},Ss=class extends Uo{constructor(t){super(),this.type="Path",this.currentPoint=new ct,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new aa(this.currentPoint.clone(),new ct(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,i){let r=new oa(this.currentPoint.clone(),new ct(t,e),new ct(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(t,e,n,i,r,a){let o=new ra(this.currentPoint.clone(),new ct(t,e),new ct(n,i),new ct(r,a));return this.curves.push(o),this.currentPoint.set(r,a),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new ca(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,i,r,a){let o=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+o,e+c,n,i,r,a),this}absarc(t,e,n,i,r,a){return this.absellipse(t,e,n,n,i,r,a),this}ellipse(t,e,n,i,r,a,o,c){let l=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(t+l,e+h,n,i,r,a,o,c),this}absellipse(t,e,n,i,r,a,o,c){let l=new ir(t,e,n,i,r,a,o,c);if(this.curves.length>0){let f=l.getPoint(0);f.equals(this.currentPoint)||this.lineTo(f.x,f.y)}this.curves.push(l);let h=l.getPoint(1);return this.currentPoint.copy(h),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},bs=class extends Ss{constructor(t){super(t),this.uuid=si(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,i=this.holes.length;n<i;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(i.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let i=this.holes[e];t.holes.push(i.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let i=t.holes[e];this.holes.push(new Ss().fromJSON(i))}return this}};function Qv(s,t,e=2){let n=t&&t.length,i=n?t[0]*e:s.length,r=F0(s,0,i,e,!0),a=[];if(!r||r.next===r.prev)return a;let o,c,l;if(n&&(r=sx(s,t,r,e)),s.length>80*e){o=s[0],c=s[1];let h=o,f=c;for(let u=e;u<i;u+=e){let d=s[u],p=s[u+1];d<o&&(o=d),p<c&&(c=p),d>h&&(h=d),p>f&&(f=p)}l=Math.max(h-o,f-c),l=l!==0?32767/l:0}return Oo(r,a,e,o,c,l,0),a}function F0(s,t,e,n,i){let r;if(i===mx(s,t,e,n)>0)for(let a=t;a<e;a+=n)r=im(a/n|0,s[a],s[a+1],r);else for(let a=e-n;a>=t;a-=n)r=im(a/n|0,s[a],s[a+1],r);return r&&ha(r,r.next)&&(zo(r),r=r.next),r}function sr(s,t){if(!s)return s;t||(t=s);let e=s,n;do if(n=!1,!e.steiner&&(ha(e,e.next)||He(e.prev,e,e.next)===0)){if(zo(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function Oo(s,t,e,n,i,r,a){if(!s)return;!a&&r&&cx(s,n,i,r);let o=s;for(;s.prev!==s.next;){let c=s.prev,l=s.next;if(r?ex(s,n,i,r):tx(s)){t.push(c.i,s.i,l.i),zo(s),s=l.next,o=l.next;continue}if(s=l,s===o){a?a===1?(s=nx(sr(s),t),Oo(s,t,e,n,i,r,2)):a===2&&ix(s,t,e,n,i,r):Oo(sr(s),t,e,n,i,r,1);break}}}function tx(s){let t=s.prev,e=s,n=s.next;if(He(t,e,n)>=0)return!1;let i=t.x,r=e.x,a=n.x,o=t.y,c=e.y,l=n.y,h=Math.min(i,r,a),f=Math.min(o,c,l),u=Math.max(i,r,a),d=Math.max(o,c,l),p=n.next;for(;p!==t;){if(p.x>=h&&p.x<=u&&p.y>=f&&p.y<=d&&so(i,o,r,c,a,l,p.x,p.y)&&He(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function ex(s,t,e,n){let i=s.prev,r=s,a=s.next;if(He(i,r,a)>=0)return!1;let o=i.x,c=r.x,l=a.x,h=i.y,f=r.y,u=a.y,d=Math.min(o,c,l),p=Math.min(h,f,u),v=Math.max(o,c,l),m=Math.max(h,f,u),g=Wf(d,p,t,e,n),y=Wf(v,m,t,e,n),A=s.prevZ,_=s.nextZ;for(;A&&A.z>=g&&_&&_.z<=y;){if(A.x>=d&&A.x<=v&&A.y>=p&&A.y<=m&&A!==i&&A!==a&&so(o,h,c,f,l,u,A.x,A.y)&&He(A.prev,A,A.next)>=0||(A=A.prevZ,_.x>=d&&_.x<=v&&_.y>=p&&_.y<=m&&_!==i&&_!==a&&so(o,h,c,f,l,u,_.x,_.y)&&He(_.prev,_,_.next)>=0))return!1;_=_.nextZ}for(;A&&A.z>=g;){if(A.x>=d&&A.x<=v&&A.y>=p&&A.y<=m&&A!==i&&A!==a&&so(o,h,c,f,l,u,A.x,A.y)&&He(A.prev,A,A.next)>=0)return!1;A=A.prevZ}for(;_&&_.z<=y;){if(_.x>=d&&_.x<=v&&_.y>=p&&_.y<=m&&_!==i&&_!==a&&so(o,h,c,f,l,u,_.x,_.y)&&He(_.prev,_,_.next)>=0)return!1;_=_.nextZ}return!0}function nx(s,t){let e=s;do{let n=e.prev,i=e.next.next;!ha(n,i)&&O0(n,e,e.next,i)&&Bo(n,i)&&Bo(i,n)&&(t.push(n.i,e.i,i.i),zo(e),zo(e.next),e=s=i),e=e.next}while(e!==s);return sr(e)}function ix(s,t,e,n,i,r){let a=s;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&fx(a,o)){let c=B0(a,o);a=sr(a,a.next),c=sr(c,c.next),Oo(a,t,e,n,i,r,0),Oo(c,t,e,n,i,r,0);return}o=o.next}a=a.next}while(a!==s)}function sx(s,t,e,n){let i=[];for(let r=0,a=t.length;r<a;r++){let o=t[r]*n,c=r<a-1?t[r+1]*n:s.length,l=F0(s,o,c,n,!1);l===l.next&&(l.steiner=!0),i.push(ux(l))}i.sort(rx);for(let r=0;r<i.length;r++)e=ax(i[r],e);return e}function rx(s,t){let e=s.x-t.x;if(e===0&&(e=s.y-t.y,e===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(t.next.y-t.y)/(t.next.x-t.x);e=n-i}return e}function ax(s,t){let e=ox(s,t);if(!e)return t;let n=B0(e,s);return sr(n,n.next),sr(e,e.next)}function ox(s,t){let e=t,n=s.x,i=s.y,r=-1/0,a;if(ha(s,e))return e;do{if(ha(s,e.next))return e.next;if(i<=e.y&&i>=e.next.y&&e.next.y!==e.y){let f=e.x+(i-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=n&&f>r&&(r=f,a=e.x<e.next.x?e:e.next,f===n))return a}e=e.next}while(e!==t);if(!a)return null;let o=a,c=a.x,l=a.y,h=1/0;e=a;do{if(n>=e.x&&e.x>=c&&n!==e.x&&U0(i<l?n:r,i,c,l,i<l?r:n,i,e.x,e.y)){let f=Math.abs(i-e.y)/(n-e.x);Bo(e,s)&&(f<h||f===h&&(e.x>a.x||e.x===a.x&&lx(a,e)))&&(a=e,h=f)}e=e.next}while(e!==o);return a}function lx(s,t){return He(s.prev,s,t.prev)<0&&He(t.next,s,s.next)<0}function cx(s,t,e,n){let i=s;do i.z===0&&(i.z=Wf(i.x,i.y,t,e,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,hx(i)}function hx(s){let t,e=1;do{let n=s,i;s=null;let r=null;for(t=0;n;){t++;let a=n,o=0;for(let l=0;l<e&&(o++,a=a.nextZ,!!a);l++);let c=e;for(;o>0||c>0&&a;)o!==0&&(c===0||!a||n.z<=a.z)?(i=n,n=n.nextZ,o--):(i=a,a=a.nextZ,c--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=a}r.nextZ=null,e*=2}while(t>1);return s}function Wf(s,t,e,n,i){return s=(s-e)*i|0,t=(t-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,s|t<<1}function ux(s){let t=s,e=s;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==s);return e}function U0(s,t,e,n,i,r,a,o){return(i-a)*(t-o)>=(s-a)*(r-o)&&(s-a)*(n-o)>=(e-a)*(t-o)&&(e-a)*(r-o)>=(i-a)*(n-o)}function so(s,t,e,n,i,r,a,o){return!(s===a&&t===o)&&U0(s,t,e,n,i,r,a,o)}function fx(s,t){return s.next.i!==t.i&&s.prev.i!==t.i&&!dx(s,t)&&(Bo(s,t)&&Bo(t,s)&&px(s,t)&&(He(s.prev,s,t.prev)||He(s,t.prev,t))||ha(s,t)&&He(s.prev,s,s.next)>0&&He(t.prev,t,t.next)>0)}function He(s,t,e){return(t.y-s.y)*(e.x-t.x)-(t.x-s.x)*(e.y-t.y)}function ha(s,t){return s.x===t.x&&s.y===t.y}function O0(s,t,e,n){let i=ah(He(s,t,e)),r=ah(He(s,t,n)),a=ah(He(e,n,s)),o=ah(He(e,n,t));return!!(i!==r&&a!==o||i===0&&rh(s,e,t)||r===0&&rh(s,n,t)||a===0&&rh(e,s,n)||o===0&&rh(e,t,n))}function rh(s,t,e){return t.x<=Math.max(s.x,e.x)&&t.x>=Math.min(s.x,e.x)&&t.y<=Math.max(s.y,e.y)&&t.y>=Math.min(s.y,e.y)}function ah(s){return s>0?1:s<0?-1:0}function dx(s,t){let e=s;do{if(e.i!==s.i&&e.next.i!==s.i&&e.i!==t.i&&e.next.i!==t.i&&O0(e,e.next,s,t))return!0;e=e.next}while(e!==s);return!1}function Bo(s,t){return He(s.prev,s,s.next)<0?He(s,t,s.next)>=0&&He(s,s.prev,t)>=0:He(s,t,s.prev)<0||He(s,s.next,t)<0}function px(s,t){let e=s,n=!1,i=(s.x+t.x)/2,r=(s.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&i<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==s);return n}function B0(s,t){let e=qf(s.i,s.x,s.y),n=qf(t.i,t.x,t.y),i=s.next,r=t.prev;return s.next=t,t.prev=s,e.next=i,i.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function im(s,t,e,n){let i=qf(s,t,e);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function zo(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function qf(s,t,e){return{i:s,x:t,y:e,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function mx(s,t,e,n){let i=0;for(let r=t,a=e-n;r<e;r+=n)i+=(s[a]-s[r])*(s[r+1]+s[a+1]),a=r;return i}var Xf=class{static triangulate(t,e,n=2){return Qv(t,e,n)}},ti=class s{static area(t){let e=t.length,n=0;for(let i=e-1,r=0;r<e;i=r++)n+=t[i].x*t[r].y-t[r].x*t[i].y;return n*.5}static isClockWise(t){return s.area(t)<0}static triangulateShape(t,e){let n=[],i=[],r=[];sm(t),rm(n,t);let a=t.length;e.forEach(sm);for(let c=0;c<e.length;c++)i.push(a),a+=e[c].length,rm(n,e[c]);let o=Xf.triangulate(n,i);for(let c=0;c<o.length;c+=3)r.push(o.slice(c,c+3));return r}};function sm(s){let t=s.length;t>2&&s[t-1].equals(s[0])&&s.pop()}function rm(s,t){for(let e=0;e<t.length;e++)s.push(t[e].x),s.push(t[e].y)}var ko=class s extends ae{constructor(t=new bs([new ct(.5,.5),new ct(-.5,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,i=[],r=[];for(let o=0,c=t.length;o<c;o++){let l=t[o];a(l)}this.setAttribute("position",new Gt(i,3)),this.setAttribute("uv",new Gt(r,2)),this.computeVertexNormals();function a(o){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,h=e.steps!==void 0?e.steps:1,f=e.depth!==void 0?e.depth:1,u=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,v=e.bevelOffset!==void 0?e.bevelOffset:0,m=e.bevelSegments!==void 0?e.bevelSegments:3,g=e.extrudePath,y=e.UVGenerator!==void 0?e.UVGenerator:gx,A,_=!1,T,M,x,S;if(g){A=g.getSpacedPoints(h),_=!0,u=!1;let et=g.isCatmullRomCurve3?g.closed:!1;T=g.computeFrenetFrames(h,et),M=new R,x=new R,S=new R}u||(m=0,d=0,p=0,v=0);let P=o.extractPoints(l),E=P.shape,N=P.holes;!ti.isClockWise(E)&&(E=E.reverse());for(let et=0,gt=N.length;et<gt;et++){let dt=N[et];ti.isClockWise(dt)&&(N[et]=dt.reverse())}function D(et){let dt=10000000000000001e-36,Ot=et[0];for(let wt=1;wt<=et.length;wt++){let fe=wt%et.length,Xt=et[fe],U=Xt.x-Ot.x,X=Xt.y-Ot.y,St=U*U+X*X,I=Math.max(Math.abs(Xt.x),Math.abs(Xt.y),Math.abs(Ot.x),Math.abs(Ot.y)),Kt=dt*I*I;if(St<=Kt){et.splice(fe,1),wt--;continue}Ot=Xt}}D(E),N.forEach(D);let V=N.length,H=E;for(let et=0;et<V;et++){let gt=N[et];E=E.concat(gt)}function J(et,gt,dt){return gt||$t("ExtrudeGeometry: vec does not exist"),et.clone().addScaledVector(gt,dt)}let F=E.length;function K(et,gt,dt){let Ot,wt,fe,Xt=et.x-gt.x,U=et.y-gt.y,X=dt.x-et.x,St=dt.y-et.y,I=Xt*Xt+U*U,Kt=Xt*St-U*X;if(Math.abs(Kt)>Number.EPSILON){let jt=Math.sqrt(I),Ht=Math.sqrt(X*X+St*St),ut=gt.x-U/jt,xe=gt.y+Xt/jt,Ft=dt.x-St/Ht,Vt=dt.y+X/Ht,C=((Ft-ut)*St-(Vt-xe)*X)/(Xt*St-U*X);Ot=ut+Xt*C-et.x,wt=xe+U*C-et.y;let b=Ot*Ot+wt*wt;if(b<=2)return new ct(Ot,wt);fe=Math.sqrt(b/2)}else{let jt=!1;Xt>Number.EPSILON?X>Number.EPSILON&&(jt=!0):Xt<-Number.EPSILON?X<-Number.EPSILON&&(jt=!0):Math.sign(U)===Math.sign(St)&&(jt=!0),jt?(Ot=-U,wt=Xt,fe=Math.sqrt(I)):(Ot=Xt,wt=U,fe=Math.sqrt(I/2))}return new ct(Ot/fe,wt/fe)}let j=[];for(let et=0,gt=H.length,dt=gt-1,Ot=et+1;et<gt;et++,dt++,Ot++)dt===gt&&(dt=0),Ot===gt&&(Ot=0),j[et]=K(H[et],H[dt],H[Ot]);let B=[],q,W=j.concat();for(let et=0,gt=V;et<gt;et++){let dt=N[et];q=[];for(let Ot=0,wt=dt.length,fe=wt-1,Xt=Ot+1;Ot<wt;Ot++,fe++,Xt++)fe===wt&&(fe=0),Xt===wt&&(Xt=0),q[Ot]=K(dt[Ot],dt[fe],dt[Xt]);B.push(q),W=W.concat(q)}let rt;if(m===0)rt=ti.triangulateShape(H,N);else{let et=[],gt=[];for(let dt=0;dt<m;dt++){let Ot=dt/m,wt=d*Math.cos(Ot*Math.PI/2),fe=p*Math.sin(Ot*Math.PI/2)+v;for(let Xt=0,U=H.length;Xt<U;Xt++){let X=J(H[Xt],j[Xt],fe);Nt(X.x,X.y,-wt),Ot===0&&et.push(X)}for(let Xt=0,U=V;Xt<U;Xt++){let X=N[Xt];q=B[Xt];let St=[];for(let I=0,Kt=X.length;I<Kt;I++){let jt=J(X[I],q[I],fe);Nt(jt.x,jt.y,-wt),Ot===0&&St.push(jt)}Ot===0&&gt.push(St)}}rt=ti.triangulateShape(et,gt)}let O=rt.length,st=p+v;for(let et=0;et<F;et++){let gt=u?J(E[et],W[et],st):E[et];_?(x.copy(T.normals[0]).multiplyScalar(gt.x),M.copy(T.binormals[0]).multiplyScalar(gt.y),S.copy(A[0]).add(x).add(M),Nt(S.x,S.y,S.z)):Nt(gt.x,gt.y,0)}for(let et=1;et<=h;et++)for(let gt=0;gt<F;gt++){let dt=u?J(E[gt],W[gt],st):E[gt];_?(x.copy(T.normals[et]).multiplyScalar(dt.x),M.copy(T.binormals[et]).multiplyScalar(dt.y),S.copy(A[et]).add(x).add(M),Nt(S.x,S.y,S.z)):Nt(dt.x,dt.y,f/h*et)}for(let et=m-1;et>=0;et--){let gt=et/m,dt=d*Math.cos(gt*Math.PI/2),Ot=p*Math.sin(gt*Math.PI/2)+v;for(let wt=0,fe=H.length;wt<fe;wt++){let Xt=J(H[wt],j[wt],Ot);Nt(Xt.x,Xt.y,f+dt)}for(let wt=0,fe=N.length;wt<fe;wt++){let Xt=N[wt];q=B[wt];for(let U=0,X=Xt.length;U<X;U++){let St=J(Xt[U],q[U],Ot);_?Nt(St.x,St.y+A[h-1].y,A[h-1].x+dt):Nt(St.x,St.y,f+dt)}}}ht(),Lt();function ht(){let et=i.length/3;if(u){let gt=0,dt=F*gt;for(let Ot=0;Ot<O;Ot++){let wt=rt[Ot];ue(wt[2]+dt,wt[1]+dt,wt[0]+dt)}gt=h+m*2,dt=F*gt;for(let Ot=0;Ot<O;Ot++){let wt=rt[Ot];ue(wt[0]+dt,wt[1]+dt,wt[2]+dt)}}else{for(let gt=0;gt<O;gt++){let dt=rt[gt];ue(dt[2],dt[1],dt[0])}for(let gt=0;gt<O;gt++){let dt=rt[gt];ue(dt[0]+F*h,dt[1]+F*h,dt[2]+F*h)}}n.addGroup(et,i.length/3-et,0)}function Lt(){let et=i.length/3,gt=0;mt(H,gt),gt+=H.length;for(let dt=0,Ot=N.length;dt<Ot;dt++){let wt=N[dt];mt(wt,gt),gt+=wt.length}n.addGroup(et,i.length/3-et,1)}function mt(et,gt){let dt=et.length;for(;--dt>=0;){let Ot=dt,wt=dt-1;wt<0&&(wt=et.length-1);for(let fe=0,Xt=h+m*2;fe<Xt;fe++){let U=F*fe,X=F*(fe+1),St=gt+Ot+U,I=gt+wt+U,Kt=gt+wt+X,jt=gt+Ot+X;pt(St,I,Kt,jt)}}}function Nt(et,gt,dt){c.push(et),c.push(gt),c.push(dt)}function ue(et,gt,dt){kt(et),kt(gt),kt(dt);let Ot=i.length/3,wt=y.generateTopUV(n,i,Ot-3,Ot-2,Ot-1);Jt(wt[0]),Jt(wt[1]),Jt(wt[2])}function pt(et,gt,dt,Ot){kt(et),kt(gt),kt(Ot),kt(gt),kt(dt),kt(Ot);let wt=i.length/3,fe=y.generateSideWallUV(n,i,wt-6,wt-3,wt-2,wt-1);Jt(fe[0]),Jt(fe[1]),Jt(fe[3]),Jt(fe[1]),Jt(fe[2]),Jt(fe[3])}function kt(et){i.push(c[et*3+0]),i.push(c[et*3+1]),i.push(c[et*3+2])}function Jt(et){r.push(et.x),r.push(et.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return vx(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,a=t.shapes.length;r<a;r++){let o=e[t.shapes[r]];n.push(o)}let i=t.options.extrudePath;return i!==void 0&&(t.options.extrudePath=new Uh[i.type]().fromJSON(i)),new s(n,t.options)}},gx={generateTopUV:function(s,t,e,n,i){let r=t[e*3],a=t[e*3+1],o=t[n*3],c=t[n*3+1],l=t[i*3],h=t[i*3+1];return[new ct(r,a),new ct(o,c),new ct(l,h)]},generateSideWallUV:function(s,t,e,n,i,r){let a=t[e*3],o=t[e*3+1],c=t[e*3+2],l=t[n*3],h=t[n*3+1],f=t[n*3+2],u=t[i*3],d=t[i*3+1],p=t[i*3+2],v=t[r*3],m=t[r*3+1],g=t[r*3+2];return Math.abs(o-h)<Math.abs(a-l)?[new ct(a,1-c),new ct(l,1-f),new ct(u,1-p),new ct(v,1-g)]:[new ct(o,1-c),new ct(h,1-f),new ct(d,1-p),new ct(m,1-g)]}};function vx(s,t,e){if(e.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];e.shapes.push(r.uuid)}else e.shapes.push(s.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Vo=class s extends Zi{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Go=class s extends ae{constructor(t=[new ct(0,-.5),new ct(.5,0),new ct(0,.5)],e=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:i},e=Math.floor(e),i=oe(i,0,Math.PI*2);let r=[],a=[],o=[],c=[],l=[],h=1/e,f=new R,u=new ct,d=new R,p=new R,v=new R,m=0,g=0;for(let y=0;y<=t.length-1;y++)switch(y){case 0:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,v.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:v.normalize(),c.push(v.x,v.y,v.z);break;default:m=t[y+1].x-t[y].x,g=t[y+1].y-t[y].y,d.x=g*1,d.y=-m,d.z=g*0,p.copy(d),d.x+=v.x,d.y+=v.y,d.z+=v.z,d.normalize(),c.push(d.x,d.y,d.z),v.copy(p)}for(let y=0;y<=e;y++){let A=n+y*h*i,_=Math.sin(A),T=Math.cos(A);for(let M=0;M<=t.length-1;M++){f.x=t[M].x*_,f.y=t[M].y,f.z=t[M].x*T,a.push(f.x,f.y,f.z),u.x=y/e,u.y=M/(t.length-1),o.push(u.x,u.y);let x=c[3*M+0]*_,S=c[3*M+1],P=c[3*M+0]*T;l.push(x,S,P)}}for(let y=0;y<e;y++)for(let A=0;A<t.length-1;A++){let _=A+y*t.length,T=_,M=_+t.length,x=_+t.length+1,S=_+1;r.push(T,M,S),r.push(x,S,M)}this.setIndex(r),this.setAttribute("position",new Gt(a,3)),this.setAttribute("uv",new Gt(o,2)),this.setAttribute("normal",new Gt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.points,t.segments,t.phiStart,t.phiLength)}},ua=class s extends Zi{constructor(t=1,e=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,t,e),this.type="OctahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},Pi=class s extends ae{constructor(t=1,e=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:i};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(i),l=o+1,h=c+1,f=t/o,u=e/c,d=[],p=[],v=[],m=[];for(let g=0;g<h;g++){let y=g*u-a;for(let A=0;A<l;A++){let _=A*f-r;p.push(_,-y,0),v.push(0,0,1),m.push(A/o),m.push(1-g/c)}}for(let g=0;g<c;g++)for(let y=0;y<o;y++){let A=y+l*g,_=y+l*(g+1),T=y+1+l*(g+1),M=y+1+l*g;d.push(A,_,M),d.push(_,T,M)}this.setIndex(d),this.setAttribute("position",new Gt(p,3)),this.setAttribute("normal",new Gt(v,3)),this.setAttribute("uv",new Gt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.width,t.height,t.widthSegments,t.heightSegments)}},Ho=class s extends ae{constructor(t=.5,e=1,n=32,i=1,r=0,a=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:t,outerRadius:e,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:a},n=Math.max(3,n),i=Math.max(1,i);let o=[],c=[],l=[],h=[],f=t,u=(e-t)/i,d=new R,p=new ct;for(let v=0;v<=i;v++){for(let m=0;m<=n;m++){let g=r+m/n*a;d.x=f*Math.cos(g),d.y=f*Math.sin(g),c.push(d.x,d.y,d.z),l.push(0,0,1),p.x=(d.x/e+1)/2,p.y=(d.y/e+1)/2,h.push(p.x,p.y)}f+=u}for(let v=0;v<i;v++){let m=v*(n+1);for(let g=0;g<n;g++){let y=g+m,A=y,_=y+n+1,T=y+n+2,M=y+1;o.push(A,_,M),o.push(_,T,M)}}this.setIndex(o),this.setAttribute("position",new Gt(c,3)),this.setAttribute("normal",new Gt(l,3)),this.setAttribute("uv",new Gt(h,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},jo=class s extends ae{constructor(t=new bs([new ct(0,.5),new ct(-.5,-.5),new ct(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],i=[],r=[],a=[],o=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let h=0;h<t.length;h++)l(t[h]),this.addGroup(o,c,h),o+=c,c=0;this.setIndex(n),this.setAttribute("position",new Gt(i,3)),this.setAttribute("normal",new Gt(r,3)),this.setAttribute("uv",new Gt(a,2));function l(h){let f=i.length/3,u=h.extractPoints(e),d=u.shape,p=u.holes;ti.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,g=p.length;m<g;m++){let y=p[m];ti.isClockWise(y)===!0&&(p[m]=y.reverse())}let v=ti.triangulateShape(d,p);for(let m=0,g=p.length;m<g;m++){let y=p[m];d=d.concat(y)}for(let m=0,g=d.length;m<g;m++){let y=d[m];i.push(y.x,y.y,0),r.push(0,0,1),a.push(y.x,y.y)}for(let m=0,g=v.length;m<g;m++){let y=v[m],A=y[0]+f,_=y[1]+f,T=y[2]+f;n.push(A,_,T),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return xx(e,t)}static fromJSON(t,e){let n=[];for(let i=0,r=t.shapes.length;i<r;i++){let a=e[t.shapes[i]];n.push(a)}return new s(n,t.curveSegments)}};function xx(s,t){if(t.shapes=[],Array.isArray(s))for(let e=0,n=s.length;e<n;e++){let i=s[e];t.shapes.push(i.uuid)}else t.shapes.push(s.uuid);return t}var ws=class s extends ae{constructor(t=1,e=32,n=16,i=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:i,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],f=new R,u=new R,d=[],p=[],v=[],m=[];for(let g=0;g<=n;g++){let y=[],A=g/n,_=a+A*o,T=t*Math.cos(_),M=Math.sqrt(t*t-T*T),x=0;g===0&&a===0?x=.5/e:g===n&&c===Math.PI&&(x=-.5/e);for(let S=0;S<=e;S++){let P=S/e,E=i+P*r;f.x=-M*Math.cos(E),f.y=T,f.z=M*Math.sin(E),p.push(f.x,f.y,f.z),u.copy(f).normalize(),v.push(u.x,u.y,u.z),m.push(P+x,1-A),y.push(l++)}h.push(y)}for(let g=0;g<n;g++)for(let y=0;y<e;y++){let A=h[g][y+1],_=h[g][y],T=h[g+1][y],M=h[g+1][y+1];(g!==0||a>0)&&d.push(A,_,M),(g!==n-1||c<Math.PI)&&d.push(_,T,M)}this.setIndex(d),this.setAttribute("position",new Gt(p,3)),this.setAttribute("normal",new Gt(v,3)),this.setAttribute("uv",new Gt(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},Wo=class s extends Zi{constructor(t=1,e=0){let n=[1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],i=[2,1,0,0,3,2,1,3,0,2,3,1];super(n,i,t,e),this.type="TetrahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new s(t.radius,t.detail)}},qo=class s extends ae{constructor(t=1,e=.4,n=12,i=48,r=Math.PI*2,a=0,o=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:i,arc:r,thetaStart:a,thetaLength:o},n=Math.floor(n),i=Math.floor(i);let c=[],l=[],h=[],f=[],u=new R,d=new R,p=new R;for(let v=0;v<=n;v++){let m=a+v/n*o;for(let g=0;g<=i;g++){let y=g/i*r;d.x=(t+e*Math.cos(m))*Math.cos(y),d.y=(t+e*Math.cos(m))*Math.sin(y),d.z=e*Math.sin(m),l.push(d.x,d.y,d.z),u.x=t*Math.cos(y),u.y=t*Math.sin(y),p.subVectors(d,u).normalize(),h.push(p.x,p.y,p.z),f.push(g/i),f.push(v/n)}}for(let v=1;v<=n;v++)for(let m=1;m<=i;m++){let g=(i+1)*v+m-1,y=(i+1)*(v-1)+m-1,A=(i+1)*(v-1)+m,_=(i+1)*v+m;c.push(g,y,_),c.push(y,A,_)}this.setIndex(c),this.setAttribute("position",new Gt(l,3)),this.setAttribute("normal",new Gt(h,3)),this.setAttribute("uv",new Gt(f,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Xo=class s extends ae{constructor(t=1,e=.4,n=64,i=8,r=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:t,tube:e,tubularSegments:n,radialSegments:i,p:r,q:a},n=Math.floor(n),i=Math.floor(i);let o=[],c=[],l=[],h=[],f=new R,u=new R,d=new R,p=new R,v=new R,m=new R,g=new R;for(let A=0;A<=n;++A){let _=A/n*r*Math.PI*2;y(_,r,a,t,d),y(_+.01,r,a,t,p),m.subVectors(p,d),g.addVectors(p,d),v.crossVectors(m,g),g.crossVectors(v,m),v.normalize(),g.normalize();for(let T=0;T<=i;++T){let M=T/i*Math.PI*2,x=-e*Math.cos(M),S=e*Math.sin(M);f.x=d.x+(x*g.x+S*v.x),f.y=d.y+(x*g.y+S*v.y),f.z=d.z+(x*g.z+S*v.z),c.push(f.x,f.y,f.z),u.subVectors(f,d).normalize(),l.push(u.x,u.y,u.z),h.push(A/n),h.push(T/i)}}for(let A=1;A<=n;A++)for(let _=1;_<=i;_++){let T=(i+1)*(A-1)+(_-1),M=(i+1)*A+(_-1),x=(i+1)*A+_,S=(i+1)*(A-1)+_;o.push(T,M,S),o.push(M,x,S)}this.setIndex(o),this.setAttribute("position",new Gt(c,3)),this.setAttribute("normal",new Gt(l,3)),this.setAttribute("uv",new Gt(h,2));function y(A,_,T,M,x){let S=Math.cos(A),P=Math.sin(A),E=T/_*A,N=Math.cos(E);x.x=M*(2+N)*.5*S,x.y=M*(2+N)*P*.5,x.z=M*Math.sin(E)*.5}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new s(t.radius,t.tube,t.tubularSegments,t.radialSegments,t.p,t.q)}},$o=class s extends ae{constructor(t=new la(new R(-1,-1,0),new R(-1,1,0),new R(1,1,0)),e=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:i,closed:r};let a=t.computeFrenetFrames(e,r);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new R,c=new R,l=new ct,h=new R,f=[],u=[],d=[],p=[];v(),this.setIndex(p),this.setAttribute("position",new Gt(f,3)),this.setAttribute("normal",new Gt(u,3)),this.setAttribute("uv",new Gt(d,2));function v(){for(let A=0;A<e;A++)m(A);m(r===!1?e:0),y(),g()}function m(A){h=t.getPointAt(A/e,h);let _=a.normals[A],T=a.binormals[A];for(let M=0;M<=i;M++){let x=M/i*Math.PI*2,S=Math.sin(x),P=-Math.cos(x);c.x=P*_.x+S*T.x,c.y=P*_.y+S*T.y,c.z=P*_.z+S*T.z,c.normalize(),u.push(c.x,c.y,c.z),o.x=h.x+n*c.x,o.y=h.y+n*c.y,o.z=h.z+n*c.z,f.push(o.x,o.y,o.z)}}function g(){for(let A=1;A<=e;A++)for(let _=1;_<=i;_++){let T=(i+1)*(A-1)+(_-1),M=(i+1)*A+(_-1),x=(i+1)*A+_,S=(i+1)*(A-1)+_;p.push(T,M,S),p.push(M,x,S)}}function y(){for(let A=0;A<=e;A++)for(let _=0;_<=i;_++)l.x=A/e,l.y=_/i,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this.tangents=t.tangents,this.normals=t.normals,this.binormals=t.binormals,this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new s(new Uh[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}},Yo=class extends ae{constructor(t=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:t},t!==null){let e=[],n=new Set,i=new R,r=new R;if(t.index!==null){let a=t.attributes.position,o=t.index,c=t.groups;c.length===0&&(c=[{start:0,count:o.count,materialIndex:0}]);for(let l=0,h=c.length;l<h;++l){let f=c[l],u=f.start,d=f.count;for(let p=u,v=Math.min(o.count,u+d);p<v;p+=3)for(let m=0;m<3;m++){let g=o.getX(p+m),y=o.getX(p+(m+1)%3);i.fromBufferAttribute(a,g),r.fromBufferAttribute(a,y),am(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}}else{let a=t.attributes.position;for(let o=0,c=a.count/3;o<c;o++)for(let l=0;l<3;l++){let h=3*o+l,f=3*o+(l+1)%3;i.fromBufferAttribute(a,h),r.fromBufferAttribute(a,f),am(i,r,n)===!0&&(e.push(i.x,i.y,i.z),e.push(r.x,r.y,r.z))}}this.setAttribute("position",new Gt(e,3))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}};function am(s,t,e){let n=`${s.x},${s.y},${s.z}-${t.x},${t.y},${t.z}`,i=`${t.x},${t.y},${t.z}-${s.x},${s.y},${s.z}`;return e.has(n)===!0||e.has(i)===!0?!1:(e.add(n),e.add(i),!0)}var om=Object.freeze({__proto__:null,BoxGeometry:Ms,CapsuleGeometry:Co,CircleGeometry:Ro,ConeGeometry:sa,CylinderGeometry:ia,DodecahedronGeometry:Po,EdgesGeometry:Io,ExtrudeGeometry:ko,IcosahedronGeometry:Vo,LatheGeometry:Go,OctahedronGeometry:ua,PlaneGeometry:Pi,PolyhedronGeometry:Zi,RingGeometry:Ho,ShapeGeometry:jo,SphereGeometry:ws,TetrahedronGeometry:Wo,TorusGeometry:qo,TorusKnotGeometry:Xo,TubeGeometry:$o,WireframeGeometry:Yo}),Zo=class extends nn{constructor(t){super(),this.isShadowMaterial=!0,this.type="ShadowMaterial",this.color=new Bt(0),this.transparent=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.fog=t.fog,this}};function pr(s){let t={};for(let e in s){t[e]={};for(let n in s[e]){let i=s[e][n];if(lm(i))i.isRenderTargetTexture?(It("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=i.clone();else if(Array.isArray(i))if(lm(i[0])){let r=[];for(let a=0,o=i.length;a<o;a++)r[a]=i[a].clone();t[e][n]=r}else t[e][n]=i.slice();else t[e][n]=i}}return t}function En(s){let t={};for(let e=0;e<s.length;e++){let n=pr(s[e]);for(let i in n)t[i]=n[i]}return t}function lm(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function _x(s){let t=[];for(let e=0;e<s.length;e++)t.push(s[e].clone());return t}function Bd(s){let t=s.getRenderTarget();return t===null?s.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ye.workingColorSpace}var zd={clone:pr,merge:En},yx=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ax=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,wn=class extends nn{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=yx,this.fragmentShader=Ax,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=pr(t.uniforms),this.uniformsGroups=_x(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.linewidth=t.linewidth,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let i in this.uniforms){let a=this.uniforms[i].value;a&&a.isTexture?e.uniforms[i]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[i]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[i]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[i]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[i]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[i]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[i]={type:"m4",value:a.toArray()}:e.uniforms[i]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let i=t.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=e[i.value]||null;break;case"c":this.uniforms[n].value=new Bt().setHex(i.value);break;case"v2":this.uniforms[n].value=new ct().fromArray(i.value);break;case"v3":this.uniforms[n].value=new R().fromArray(i.value);break;case"v4":this.uniforms[n].value=new re().fromArray(i.value);break;case"m3":this.uniforms[n].value=new he().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Yt().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},fa=class extends wn{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},da=class extends nn{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Bt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fi,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Jo=class extends da{constructor(t){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new ct(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Bt(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Bt(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Bt(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(t)}get anisotropy(){return this._anisotropy}set anisotropy(t){this._anisotropy>0!=t>0&&this.version++,this._anisotropy=t}get clearcoat(){return this._clearcoat}set clearcoat(t){this._clearcoat>0!=t>0&&this.version++,this._clearcoat=t}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(t){this._diffuseRoughness>0!=t>0&&this.version++,this._diffuseRoughness=t}get iridescence(){return this._iridescence}set iridescence(t){this._iridescence>0!=t>0&&this.version++,this._iridescence=t}get dispersion(){return this._dispersion}set dispersion(t){this._dispersion>0!=t>0&&this.version++,this._dispersion=t}get reflectivity(){return oe(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(t){this.ior=(1+.4*t)/(1-.4*t)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(t){this._retroreflectivity>0!=t>0&&this.version++,this._retroreflectivity=t}get sheen(){return this._sheen}set sheen(t){this._sheen>0!=t>0&&this.version++,this._sheen=t}get transmission(){return this._transmission}set transmission(t){this._transmission>0!=t>0&&this.version++,this._transmission=t}get iridescenceThicknessRange(){return mn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(t){mn('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=t[0],this.iridescenceThicknessMaximum=t[1]}copy(t){return super.copy(t),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=t.anisotropy,this.anisotropyRotation=t.anisotropyRotation,this.anisotropyMap=t.anisotropyMap,this.clearcoat=t.clearcoat,this.clearcoatMap=t.clearcoatMap,this.clearcoatRoughness=t.clearcoatRoughness,this.clearcoatRoughnessMap=t.clearcoatRoughnessMap,this.clearcoatNormalMap=t.clearcoatNormalMap,this.clearcoatNormalScale.copy(t.clearcoatNormalScale),this.diffuseRoughness=t.diffuseRoughness,this.diffuseRoughnessMap=t.diffuseRoughnessMap,this.dispersion=t.dispersion,this.ior=t.ior,this.iridescence=t.iridescence,this.iridescenceMap=t.iridescenceMap,this.iridescenceIOR=t.iridescenceIOR,this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum,this.iridescenceThicknessMap=t.iridescenceThicknessMap,this.retroreflectivity=t.retroreflectivity,this.sheen=t.sheen,this.sheenColor.copy(t.sheenColor),this.sheenColorMap=t.sheenColorMap,this.sheenRoughness=t.sheenRoughness,this.sheenRoughnessMap=t.sheenRoughnessMap,this.transmission=t.transmission,this.transmissionMap=t.transmissionMap,this.thickness=t.thickness,this.thicknessMap=t.thicknessMap,this.attenuationDistance=t.attenuationDistance,this.attenuationColor.copy(t.attenuationColor),this.specularIntensity=t.specularIntensity,this.specularIntensityMap=t.specularIntensityMap,this.specularColor.copy(t.specularColor),this.specularColorMap=t.specularColorMap,this}},Ko=class extends nn{constructor(t){super(),this.isMeshPhongMaterial=!0,this.type="MeshPhongMaterial",this.color=new Bt(16777215),this.specular=new Bt(1118481),this.shininess=30,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fi,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Ea,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.specular.copy(t.specular),this.shininess=t.shininess,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},Qo=class extends nn{constructor(t){super(),this.isMeshToonMaterial=!0,this.defines={TOON:""},this.type="MeshToonMaterial",this.color=new Bt(16777215),this.map=null,this.gradientMap=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fi,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.gradientMap=t.gradientMap,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},tl=class extends nn{constructor(t){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fi,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(t)}copy(t){return super.copy(t),this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this}},el=class extends nn{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fi,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new kn,this.combine=Ea,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.envMapIntensity=t.envMapIntensity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}},pa=class extends nn{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=wd,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ma=class extends nn{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},nl=class extends nn{constructor(t){super(),this.isMeshMatcapMaterial=!0,this.defines={MATCAP:""},this.type="MeshMatcapMaterial",this.color=new Bt(16777215),this.matcap=null,this.map=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Fi,this.normalScale=new ct(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.alphaMap=null,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={MATCAP:""},this.color.copy(t.color),this.matcap=t.matcap,this.map=t.map,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.alphaMap=t.alphaMap,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.flatShading=t.flatShading,this.fog=t.fog,this}},il=class extends dn{constructor(t){super(),this.isLineDashedMaterial=!0,this.type="LineDashedMaterial",this.scale=1,this.dashSize=3,this.gapSize=1,this.setValues(t)}copy(t){return super.copy(t),this.scale=t.scale,this.dashSize=t.dashSize,this.gapSize=t.gapSize,this}};function fi(s,t){return!s||s.constructor===t?s:typeof t.BYTES_PER_ELEMENT=="number"?new t(s):Array.prototype.slice.call(s)}function Vr(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function z0(s){function t(i,r){return s[i]-s[r]}let e=s.length,n=new Array(e);for(let i=0;i!==e;++i)n[i]=i;return n.sort(t),n}function $f(s,t,e){let n=s.length,i=new s.constructor(n);for(let r=0,a=0;a!==n;++r){let o=e[r]*t;for(let c=0;c!==t;++c)i[a++]=s[o+c]}return i}function k0(s,t,e,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let a=r[n];if(a!==void 0)if(Array.isArray(a))do a=r[n],a!==void 0&&(t.push(r.time),e.push(...a)),r=s[i++];while(r!==void 0);else if(a.toArray!==void 0)do a=r[n],a!==void 0&&(t.push(r.time),a.toArray(e,e.length)),r=s[i++];while(r!==void 0);else do a=r[n],a!==void 0&&(t.push(r.time),e.push(a)),r=s[i++];while(r!==void 0)}function Mx(s,t,e,n,i=30){let r=s.clone();r.name=t;let a=[];for(let c=0;c<r.tracks.length;++c){let l=r.tracks[c],h=l.getValueSize(),f=[],u=[];for(let d=0;d<l.times.length;++d){let p=l.times[d]*i;if(!(p<e||p>=n)){f.push(l.times[d]);for(let v=0;v<h;++v)u.push(l.values[d*h+v])}}f.length!==0&&(l.times=fi(f,l.times.constructor),l.values=fi(u,l.values.constructor),a.push(l))}r.tracks=a;let o=1/0;for(let c=0;c<r.tracks.length;++c)o>r.tracks[c].times[0]&&(o=r.tracks[c].times[0]);for(let c=0;c<r.tracks.length;++c)r.tracks[c].shift(-1*o);return r.resetDuration(),r}function Sx(s,t=0,e=s,n=30){n<=0&&(n=30);let i=e.tracks.length,r=t/n;for(let a=0;a<i;++a){let o=e.tracks[a],c=o.ValueTypeName;if(c==="bool"||c==="string")continue;let l=s.tracks.find(function(g){return g.name===o.name&&g.ValueTypeName===c});if(l===void 0)continue;let h=0,f=o.getValueSize();o.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(h=f/3);let u=0,d=l.getValueSize();l.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline&&(u=d/3);let p=o.times.length-1,v;if(r<=o.times[0]){let g=h,y=f-h;v=o.values.slice(g,y)}else if(r>=o.times[p]){let g=p*f+h,y=g+f-h;v=o.values.slice(g,y)}else{let g=o.createInterpolant();g.evaluate(r),v=g.resultBuffer.slice()}c==="quaternion"&&new tn().fromArray(v).normalize().conjugate().toArray(v);let m=l.times.length;for(let g=0;g<m;++g)if(c==="quaternion")for(let y=0;y<d;y+=4){let A=g*d+y;tn.multiplyQuaternionsFlat(l.values,A,v,0,l.values,A)}else{let y=g*d+u,A=d-u*2;for(let _=0;_<A;++_)l.values[y+_]-=v[_]}}return s.blendMode=Gu,s}var Oh=class{static convertArray(t,e){return fi(t,e)}static isTypedArray(t){return T0(t)}static hasTangents(t){return Vr(t)}static getKeyframeOrder(t){return z0(t)}static sortedArray(t,e,n){return $f(t,e,n)}static flattenJSON(t,e,n,i){k0(t,e,n,i)}static subclip(t,e,n,i,r=30){return Mx(t,e,n,i,r)}static makeClipAdditive(t,e=0,n=t,i=30){return Sx(t,e,n,i)}},Ji=class{constructor(t,e,n,i){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,i=e[n],r=e[n-1];t:{e:{let a;n:{i:if(!(t<i)){for(let o=n+2;;){if(i===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=i,i=e[++n],t<i)break e}a=e.length;break n}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(i=r,r=e[--n-1],t>=r)break e}a=n,n=0;break n}break t}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(i=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,t,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=t*i;for(let a=0;a!==i;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},sl=class extends Ji{constructor(t,e,n,i){super(t,e,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fs,endingEnd:fs}}intervalChanged_(t,e,n){let i=this.parameterPositions,r=t-2,a=t+1,o=i[r],c=i[a];if(o===void 0)switch(this.getSettings_().endingStart){case ds:r=t,o=2*e-n;break;case Wr:r=i.length-2,o=e+i[r]-i[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case ds:a=t,c=2*n-e;break;case Wr:a=1,c=n+i[1]-i[0];break;default:a=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this._offsetPrev,f=this._offsetNext,u=this._weightPrev,d=this._weightNext,p=(n-e)/(i-e),v=p*p,m=v*p,g=-u*m+2*u*v-u*p,y=(1+u)*m+(-1.5-2*u)*v+(-.5+u)*p+1,A=(-1-d)*m+(1.5+d)*v+.5*p,_=d*m-d*v;for(let T=0;T!==o;++T)r[T]=g*a[h+T]+y*a[l+T]+A*a[c+T]+_*a[f+T];return r}},ga=class extends Ji{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=(n-e)/(i-e),f=1-h;for(let u=0;u!==o;++u)r[u]=a[l+u]*f+a[c+u]*h;return r}},rl=class extends Ji{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t){return this.copySampleValue_(t-1)}},al=class extends Ji{interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this.inTangents,f=this.outTangents;if(!h||!f){let p=(n-e)/(i-e),v=1-p;for(let m=0;m!==o;++m)r[m]=a[l+m]*v+a[c+m]*p;return r}let u=o*2,d=t-1;for(let p=0;p!==o;++p){let v=a[l+p],m=a[c+p],g=d*u+p*2,y=f[g],A=f[g+1],_=t*u+p*2,T=h[_],M=h[_+1],x=wx(n,e,y,T,i);r[p]=V0(x,v,A,M,m)}return r}};function V0(s,t,e,n,i){let r=1-s;return r*r*r*t+3*r*r*s*e+3*r*s*s*n+s*s*s*i}function bx(s,t,e,n,i){let r=1-s;return 3*r*r*(e-t)+6*r*s*(n-e)+3*s*s*(i-n)}function wx(s,t,e,n,i){let r=(s-t)/(i-t);for(let a=0;a<8;a++){let o=V0(r,t,e,n,i)-s;if(Math.abs(o)<1e-10)break;let c=bx(r,t,e,n,i);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Fn=class{constructor(t,e,n,i){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=fi(e,this.TimeBufferType),this.values=fi(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:fi(t.times,Array),values:fi(t.values,Array)};let i=t.getInterpolation();i!==t.DefaultInterpolation&&(n.interpolation=i),Vr(t.settings)&&(n.settings={inTangents:fi(t.settings.inTangents,Array),outTangents:fi(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new rl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new ga(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new sl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new al(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case jr:e=this.InterpolantFactoryMethodDiscrete;break;case vo:e=this.InterpolantFactoryMethodLinear;break;case ro:e=this.InterpolantFactoryMethodSmooth;break;case xh:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return It("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return jr;case this.InterpolantFactoryMethodLinear:return vo;case this.InterpolantFactoryMethodSmooth:return ro;case this.InterpolantFactoryMethodBezier:return xh}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]+=t;Vr(this.settings)&&(cm(this.settings.inTangents,t),cm(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,i=e.length;n!==i;++n)e[n]*=t;Vr(this.settings)&&(hm(this.settings.inTangents,t),hm(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,i=n.length,r=0,a=i-1;for(;r!==i&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==i){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&($t("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,i=this.values,r=n.length;r===0&&($t("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){$t("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){$t("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(i!==void 0&&T0(i))for(let o=0,c=i.length;o!==c;++o){let l=i[o];if(isNaN(l)){$t("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===ro,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(i)c=!0;else{let f=o*n,u=f-n,d=f+n;for(let p=0;p!==n;++p){let v=e[f+p];if(v!==e[u+p]||v!==e[d+p]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let f=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[f+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,i=new n(this.name,t,e);return i.createInterpolant=this.createInterpolant,Vr(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function cm(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]+=t}function hm(s,t){for(let e=0,n=s.length;e!==n;e+=2)s[e]*=t}Fn.prototype.ValueTypeName="";Fn.prototype.TimeBufferType=Float32Array;Fn.prototype.ValueBufferType=Float32Array;Fn.prototype.DefaultInterpolation=vo;var Ii=class extends Fn{constructor(t,e,n){super(t,e,n)}};Ii.prototype.ValueTypeName="bool";Ii.prototype.ValueBufferType=Array;Ii.prototype.DefaultInterpolation=jr;Ii.prototype.InterpolantFactoryMethodLinear=void 0;Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var va=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}};va.prototype.ValueTypeName="color";var rr=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}};rr.prototype.ValueTypeName="number";var ol=class extends Ji{constructor(t,e,n,i){super(t,e,n,i)}interpolate_(t,e,n,i){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(i-e),l=t*o;for(let h=l+o;l!==h;l+=4)tn.slerpFlat(r,0,a,l-o,a,l,c);return r}},ar=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}InterpolantFactoryMethodLinear(t){return new ol(this.times,this.values,this.getValueSize(),t)}};ar.prototype.ValueTypeName="quaternion";ar.prototype.InterpolantFactoryMethodSmooth=void 0;var Li=class extends Fn{constructor(t,e,n){super(t,e,n)}};Li.prototype.ValueTypeName="string";Li.prototype.ValueBufferType=Array;Li.prototype.DefaultInterpolation=jr;Li.prototype.InterpolantFactoryMethodLinear=void 0;Li.prototype.InterpolantFactoryMethodSmooth=void 0;var xa=class extends Fn{constructor(t,e,n,i){super(t,e,n,i)}};xa.prototype.ValueTypeName="vector";var Ts=class{constructor(t="",e=-1,n=[],i=fc){this.name=t,this.tracks=n,this.duration=e,this.blendMode=i,this.uuid=si(),this.userData={},this.duration<0&&this.resetDuration()}static parse(t){let e=[],n=t.tracks,i=1/(t.fps||1);for(let a=0,o=n.length;a!==o;++a)e.push(Ex(n[a]).scale(i));let r=new this(t.name,t.duration,e,t.blendMode);return r.uuid=t.uuid,r.userData=JSON.parse(t.userData||"{}"),r}static toJSON(t){let e=[],n=t.tracks,i={name:t.name,duration:t.duration,tracks:e,uuid:t.uuid,blendMode:t.blendMode,userData:JSON.stringify(t.userData)};for(let r=0,a=n.length;r!==a;++r)e.push(Fn.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(t,e,n,i){let r=e.length,a=[];for(let o=0;o<r;o++){let c=[],l=[];c.push((o+r-1)%r,o,(o+1)%r),l.push(0,1,0);let h=z0(c);c=$f(c,1,h),l=$f(l,1,h),!i&&c[0]===0&&(c.push(r),l.push(l[0])),a.push(new rr(".morphTargetInfluences["+e[o].name+"]",c,l).scale(1/n))}return new this(t,-1,a)}static findByName(t,e){let n=t;if(!Array.isArray(t)){let i=t;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===e)return n[i];return null}static CreateClipsFromMorphTargetSequences(t,e,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let o=0,c=t.length;o<c;o++){let l=t[o],h=l.name.match(r);if(h&&h.length>1){let f=h[1],u=i[f];u||(i[f]=u=[]),u.push(l)}}let a=[];for(let o in i)a.push(this.CreateFromMorphTargetSequence(o,i[o],e,n));return a}resetDuration(){let t=this.tracks,e=0;for(let n=0,i=t.length;n!==i;++n){let r=this.tracks[n];e=Math.max(e,r.times[r.times.length-1])}return this.duration=e,this}trim(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].trim(0,this.duration);return this}validate(){let t=!0;for(let e=0;e<this.tracks.length;e++)t=t&&this.tracks[e].validate();return t}optimize(){for(let t=0;t<this.tracks.length;t++)this.tracks[t].optimize();return this}clone(){let t=[];for(let n=0;n<this.tracks.length;n++)t.push(this.tracks[n].clone());let e=new this.constructor(this.name,this.duration,t,this.blendMode);return e.userData=JSON.parse(JSON.stringify(this.userData)),e}toJSON(){return this.constructor.toJSON(this)}};function Tx(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return rr;case"vector":case"vector2":case"vector3":case"vector4":return xa;case"color":return va;case"quaternion":return ar;case"bool":case"boolean":return Ii;case"string":return Li}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function Ex(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let t=Tx(s.type);if(s.times===void 0){let n=[],i=[];k0(s.keys,n,i,"value"),s.times=n,s.values=i}let e;return t.parse!==void 0?e=t.parse(s):e=new t(s.name,s.times,s.values,s.interpolation),Vr(s.settings)&&(e.settings={inTangents:fi(s.settings.inTangents,Float32Array),outTangents:fi(s.settings.outTangents,Float32Array)}),e}var di={enabled:!1,files:{},add:function(s,t){this.enabled!==!1&&(um(s)||(this.files[s]=t))},get:function(s){if(this.enabled!==!1&&!um(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function um(s){try{let t=s.slice(s.indexOf(":")+1);return new URL(t).protocol==="blob:"}catch{return!1}}var _a=class{constructor(t,e,n){let i=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&i.onStart!==void 0&&i.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,i.onProgress!==void 0&&i.onProgress(h,a,o),a===o&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,f){return l.push(h,f),this},this.removeHandler=function(h){let f=l.indexOf(h);return f!==-1&&l.splice(f,2),this},this.getHandler=function(h){for(let f=0,u=l.length;f<u;f+=2){let d=l[f],p=l[f+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},kd=new _a,gn=class{constructor(t){this.manager=t!==void 0?t:kd,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(i,r){n.load(t,i,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};gn.DEFAULT_MATERIAL_NAME="__DEFAULT";var ji={},Yf=class extends Error{constructor(t,e){super(t),this.response=e}},ni=class extends gn{constructor(t){super(t),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=di.get(`file:${t}`);if(r!==void 0){this.manager.itemStart(t),setTimeout(()=>{e&&e(r),this.manager.itemEnd(t)},0);return}if(ji[t]!==void 0){ji[t].push({onLoad:e,onProgress:n,onError:i});return}ji[t]=[],ji[t].push({onLoad:e,onProgress:n,onError:i});let a=new Request(t,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,c=this.responseType;fetch(a).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&It("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let h=ji[t],f=l.body.getReader(),u=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=u?parseInt(u):0,p=d!==0,v=0,m=new ReadableStream({start(g){y();function y(){f.read().then(({done:A,value:_})=>{if(A)g.close();else{v+=_.byteLength;let T=new ProgressEvent("progress",{lengthComputable:p,loaded:v,total:d});for(let M=0,x=h.length;M<x;M++){let S=h[M];S.onProgress&&S.onProgress(T)}g.enqueue(_),y()}},A=>{g.error(A)})}}});return new Response(m)}else throw new Yf(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(h=>new DOMParser().parseFromString(h,o));case"json":return l.json();default:if(o==="")return l.text();{let f=/charset="?([^;"\s]*)"?/i.exec(o),u=f&&f[1]?f[1].toLowerCase():void 0,d=new TextDecoder(u);return l.arrayBuffer().then(p=>d.decode(p))}}}).then(l=>{di.add(`file:${t}`,l);let h=ji[t];delete ji[t];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onLoad&&d.onLoad(l)}}).catch(l=>{let h=ji[t];if(h===void 0)throw this.manager.itemError(t),l;delete ji[t];for(let f=0,u=h.length;f<u;f++){let d=h[f];d.onError&&d.onError(l)}this.manager.itemError(t)}).finally(()=>{this.manager.itemEnd(t)}),this.manager.itemStart(t)}setResponseType(t){return this.responseType=t,this}setMimeType(t){return this.mimeType=t,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Bh=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new ni(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(c){i?i(c):$t(c),r.manager.itemError(t)}},n,i)}parse(t){let e=[];for(let n=0;n<t.length;n++){let i=Ts.parse(t[n]);e.push(i)}return e}},zh=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=[],o=new nr,c=new ni(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(r.withCredentials);let l=0;function h(f){c.load(t[f],function(u){let d=r.parse(u,!0);a[f]={width:d.width,height:d.height,format:d.format,mipmaps:d.mipmaps},l+=1,l===6&&(d.mipmapCount===1&&(o.minFilter=Ae),o.image=a,o.format=d.format,o.needsUpdate=!0,e&&e(o))},n,i)}if(Array.isArray(t))for(let f=0,u=t.length;f<u;++f)h(f);else c.load(t,function(f){let u=r.parse(f,!0);if(u.isCubemap){let d=u.mipmaps.length/u.mipmapCount;for(let p=0;p<d;p++){a[p]={mipmaps:[]};for(let v=0;v<u.mipmapCount;v++)a[p].mipmaps.push(u.mipmaps[p*u.mipmapCount+v]),a[p].format=u.format,a[p].width=u.width,a[p].height=u.height}o.image=a}else o.image.width=u.width,o.image.height=u.height,o.mipmaps=u.mipmaps;u.mipmapCount===1&&(o.minFilter=Ae),o.format=u.format,o.needsUpdate=!0,e&&e(o)},n,i);return o}},Fr=new WeakMap,Es=class extends gn{constructor(t){super(t)}load(t,e,n,i){this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=di.get(`image:${t}`);if(a!==void 0){if(a.complete===!0)r.manager.itemStart(t),setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);else{let f=Fr.get(a);f===void 0&&(f=[],Fr.set(a,f)),f.push({onLoad:e,onError:i})}return a}let o=Xr("img");function c(){h(),e&&e(this);let f=Fr.get(this)||[];for(let u=0;u<f.length;u++){let d=f[u];d.onLoad&&d.onLoad(this)}Fr.delete(this),r.manager.itemEnd(t)}function l(f){h(),i&&i(f),di.remove(`image:${t}`);let u=Fr.get(this)||[];for(let d=0;d<u.length;d++){let p=u[d];p.onError&&p.onError(f)}Fr.delete(this),r.manager.itemError(t),r.manager.itemEnd(t)}function h(){o.removeEventListener("load",c,!1),o.removeEventListener("error",l,!1)}return o.addEventListener("load",c,!1),o.addEventListener("error",l,!1),t.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),di.add(`image:${t}`,o),r.manager.itemStart(t),o.fetchPriority=this.priority,o.src=t,o}},kh=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=new As;r.colorSpace=Nn;let a=new Es(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path);let o=0;function c(l){a.load(t[l],function(h){r.images[l]=h,o++,o===6&&(r.needsUpdate=!0,e&&e(r))},void 0,i)}for(let l=0;l<t.length;++l)c(l);return r}},Vh=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new Xe,o=new ni(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setResponseType("arraybuffer"),o.setRequestHeader(this.requestHeader),o.setPath(this.path),o.setWithCredentials(r.withCredentials),o.load(t,function(c){let l;try{l=r.parse(c)}catch(h){i!==void 0?i(h):$t(h);return}r._applyTexData(a,l),e&&e(a,l)},n,i),a}createDataTexture(t){let e=new Xe;return this._applyTexData(e,this.parse(t)),e}_applyTexData(t,e){e.image!==void 0?t.image=e.image:e.data!==void 0&&(t.image.width=e.width,t.image.height=e.height,t.image.data=e.data),t.wrapS=e.wrapS!==void 0?e.wrapS:Dn,t.wrapT=e.wrapT!==void 0?e.wrapT:Dn,t.magFilter=e.magFilter!==void 0?e.magFilter:Ae,t.minFilter=e.minFilter!==void 0?e.minFilter:Ae,t.anisotropy=e.anisotropy!==void 0?e.anisotropy:1,e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.mipmaps!==void 0&&(t.mipmaps=e.mipmaps,t.minFilter=Yn),e.mipmapCount===1&&(t.minFilter=Ae),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),t.needsUpdate=!0}},Gh=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=new $e,a=new Es(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(t,function(o){r.image=o,r.needsUpdate=!0,e!==void 0&&e(r)},n,i),r}},vi=class extends De{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Bt(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},ll=class extends vi{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Bt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Uf=new Yt,fm=new R,dm=new R,or=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ct(512,512),this.mapType=vn,this.map=null,this.mapPass=null,this.matrix=new Yt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ri,this._frameExtents=new ct(1,1),this._viewportCount=1,this._viewports=[new re(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;fm.setFromMatrixPosition(t.matrixWorld),e.position.copy(fm),dm.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(dm),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,i){Uf.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Uf,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=i?i.z/r.x:1,o=i?i.w/r.y:1,c=i?i.x/r.x:0,l=i?i.y/r.y:0;t.coordinateSystem===ms||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(Uf)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this.filterNode=t.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.autoUpdate=this.autoUpdate,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},oh=new R,lh=new tn,Ei=new R,Ki=class extends De{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Yt,this.projectionMatrix=new Yt,this.projectionMatrixInverse=new Yt,this.coordinateSystem=Bn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose(oh,lh,Ei),Ei.x===1&&Ei.y===1&&Ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(oh,lh,Ei.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){let i=super.updateWorldMatrix(t,e,n);return this.matrixWorld.decompose(oh,lh,Ei),Ei.x===1&&Ei.y===1&&Ei.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(oh,lh,Ei.set(1,1,1)).invert(),i}clone(){return new this.constructor().copy(this)}},hs=new R,pm=new ct,mm=new ct,Ke=class extends Ki{constructor(t=50,e=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=Zs*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Xs*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return Zs*2*Math.atan(Math.tan(Xs*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){hs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(hs.x,hs.y).multiplyScalar(-t/hs.z),hs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hs.x,hs.y).multiplyScalar(-t/hs.z)}getViewSize(t,e){return this.getViewBounds(t,pm,mm),e.subVectors(mm,pm)}setViewOffset(t,e,n,i,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Xs*.5*this.fov)/this.zoom,n=2*e,i=this.aspect*n,r=-.5*i,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*i/c,e-=a.offsetY*n/l,i*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},Zf=class extends or{constructor(){super(new Ke(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(t){let e=this.camera,n=Zs*2*t.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=t.distance||e.far;(n!==e.fov||i!==e.aspect||r!==e.far)&&(e.fov=n,e.aspect=i,e.far=r,e.updateProjectionMatrix()),super.updateMatrices(t)}copy(t){return super.copy(t),this.focus=t.focus,this.aspect=t.aspect,this}toJSON(){let t=super.toJSON();return t.focus=this.focus,t.aspect=this.aspect,t}},cl=class extends vi{constructor(t,e,n=0,i=Math.PI/3,r=0,a=2){super(t,e),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.target=new De,this.distance=n,this.angle=i,this.penumbra=r,this.decay=a,this.map=null,this.shadow=new Zf}get power(){return this.intensity*Math.PI}set power(t){this.intensity=t/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.angle=t.angle,this.penumbra=t.penumbra,this.decay=t.decay,this.target=t.target.clone(),this.map=t.map,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.angle=this.angle,e.object.decay=this.decay,e.object.penumbra=this.penumbra,e.object.target=this.target.uuid,this.map&&this.map.isTexture&&(e.object.map=this.map.toJSON(t).uuid),e.object.shadow=this.shadow.toJSON(),e}},Jf=class extends or{constructor(){super(new Ke(90,1,.5,500)),this.isPointLightShadow=!0}},hl=class extends vi{constructor(t,e,n=0,i=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new Jf}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},Qi=class extends Ki{constructor(t=-1,e=1,n=1,i=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=i,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,i,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-t,a=n+t,o=i+e,c=i-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Kf=class extends or{constructor(){super(new Qi(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ul=class extends vi{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(De.DEFAULT_UP),this.updateMatrix(),this.target=new De,this.shadow=new Kf}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}},fl=class extends vi{constructor(t,e){super(t,e),this.isAmbientLight=!0,this.type="AmbientLight"}},dl=class extends vi{constructor(t,e,n=10,i=10){super(t,e),this.isRectAreaLight=!0,this.type="RectAreaLight",this.width=n,this.height=i}get power(){return this.intensity*this.width*this.height*Math.PI}set power(t){this.intensity=t/(this.width*this.height*Math.PI)}copy(t,e){return super.copy(t,e),this.width=t.width,this.height=t.height,this}toJSON(t){let e=super.toJSON(t);return e.object.width=this.width,e.object.height=this.height,e}},ya=class{constructor(){this.isSphericalHarmonics3=!0,this.coefficients=[];for(let t=0;t<9;t++)this.coefficients.push(new R)}set(t){for(let e=0;e<9;e++)this.coefficients[e].copy(t[e]);return this}zero(){for(let t=0;t<9;t++)this.coefficients[t].set(0,0,0);return this}getAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.282095),e.addScaledVector(a[1],.488603*i),e.addScaledVector(a[2],.488603*r),e.addScaledVector(a[3],.488603*n),e.addScaledVector(a[4],1.092548*(n*i)),e.addScaledVector(a[5],1.092548*(i*r)),e.addScaledVector(a[6],.315392*(3*r*r-1)),e.addScaledVector(a[7],1.092548*(n*r)),e.addScaledVector(a[8],.546274*(n*n-i*i)),e}getIrradianceAt(t,e){let n=t.x,i=t.y,r=t.z,a=this.coefficients;return e.copy(a[0]).multiplyScalar(.886227),e.addScaledVector(a[1],2*.511664*i),e.addScaledVector(a[2],2*.511664*r),e.addScaledVector(a[3],2*.511664*n),e.addScaledVector(a[4],2*.429043*n*i),e.addScaledVector(a[5],2*.429043*i*r),e.addScaledVector(a[6],.743125*r*r-.247708),e.addScaledVector(a[7],2*.429043*n*r),e.addScaledVector(a[8],.429043*(n*n-i*i)),e}add(t){for(let e=0;e<9;e++)this.coefficients[e].add(t.coefficients[e]);return this}addScaledSH(t,e){for(let n=0;n<9;n++)this.coefficients[n].addScaledVector(t.coefficients[n],e);return this}scale(t){for(let e=0;e<9;e++)this.coefficients[e].multiplyScalar(t);return this}lerp(t,e){for(let n=0;n<9;n++)this.coefficients[n].lerp(t.coefficients[n],e);return this}equals(t){for(let e=0;e<9;e++)if(!this.coefficients[e].equals(t.coefficients[e]))return!1;return!0}copy(t){return this.set(t.coefficients)}clone(){return new this.constructor().copy(this)}fromArray(t,e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].fromArray(t,e+i*3);return this}toArray(t=[],e=0){let n=this.coefficients;for(let i=0;i<9;i++)n[i].toArray(t,e+i*3);return t}static getBasisAt(t,e){let n=t.x,i=t.y,r=t.z;e[0]=.282095,e[1]=.488603*i,e[2]=.488603*r,e[3]=.488603*n,e[4]=1.092548*n*i,e[5]=1.092548*i*r,e[6]=.315392*(3*r*r-1),e[7]=1.092548*n*r,e[8]=.546274*(n*n-i*i)}},pl=class extends vi{constructor(t=new ya,e=1){super(void 0,e),mn('LightProbe: "LightProbe" has been removed. Use "LightProbeGrid" or "Scene.environment" instead.'),this.isLightProbe=!0,this.type="LightProbe",this.sh=t}copy(t,e){return super.copy(t,e),this.sh.copy(t.sh),this}toJSON(t){let e=super.toJSON(t);return e.object.sh=this.sh.toArray(),e}},gm={},ml=class s extends gn{constructor(t){super(t),this.textures={}}load(t,e,n,i){let r=this,a=new ni(r.manager);a.setPriority(r.priority),a.setCache(r.cache),a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(c){i?i(c):$t(c),r.manager.itemError(t)}},n,i)}parse(t){let e=this.createMaterialFromType(t.type);return e.fromJSON(t,this.textures),e}setTextures(t){return this.textures=t,this}createMaterialFromType(t){return s.createMaterialFromType(t)}static createMaterialFromType(t){let n={ShadowMaterial:Zo,SpriteMaterial:Kr,RawShaderMaterial:fa,ShaderMaterial:wn,PointsMaterial:ta,MeshPhysicalMaterial:Jo,MeshStandardMaterial:da,MeshPhongMaterial:Ko,MeshToonMaterial:Qo,MeshNormalMaterial:tl,MeshLambertMaterial:el,MeshDepthMaterial:pa,MeshDistanceMaterial:ma,MeshBasicMaterial:Ci,MeshMatcapMaterial:nl,LineDashedMaterial:il,LineBasicMaterial:dn,Material:nn,...gm}[t],i;return n===void 0?(mn(`MaterialLoader: Unknown material type "${t}". Use .registerMaterial() before starting the deserialization process.`),i=new nn):i=new n,i}static registerMaterial(t,e){gm[t]=e}},Aa=class{static extractUrlBase(t){let e=t.lastIndexOf("/");return e===-1?"./":t.slice(0,e+1)}static resolveURL(t,e){return typeof t!="string"||t===""?"":(/^https?:\/\//i.test(e)&&/^\//.test(t)&&(e=e.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(t)||/^data:.*,.*$/i.test(t)||/^blob:.*$/i.test(t)?t:e+t)}},gl=class extends ae{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}},vl=class extends tr{constructor(t,e,n=1){super(t,e),this.isInstancedInterleavedBuffer=!0,this.meshPerAttribute=n}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}clone(t){let e=super.clone(t);return e.meshPerAttribute=this.meshPerAttribute,e}toJSON(t){let e=super.toJSON(t);return e.isInstancedInterleavedBuffer=!0,e.meshPerAttribute=this.meshPerAttribute,e}},xl=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new ni(r.manager);a.setPriority(r.priority),a.setCache(r.cache),a.setPath(r.path),a.setRequestHeader(r.requestHeader),a.setWithCredentials(r.withCredentials),a.load(t,function(o){try{e(r.parse(JSON.parse(o)))}catch(c){i?i(c):$t(c),r.manager.itemError(t)}},n,i)}parse(t){let e={},n={};function i(d,p){if(e[p]!==void 0)return e[p];let m=d.interleavedBuffers[p],g=r(d,m.buffer),y=kr(m.type,g),A;return m.isInstancedInterleavedBuffer?A=new vl(y,m.stride,m.meshPerAttribute):A=new tr(y,m.stride),A.uuid=m.uuid,m.usage!==void 0&&A.setUsage(m.usage),e[p]=A,A}function r(d,p){if(n[p]!==void 0)return n[p];let m=d.arrayBuffers[p],g=new Uint32Array(m).buffer;return n[p]=g,g}let a=t.isInstancedBufferGeometry?new gl:new ae;t.isInstancedBufferGeometry&&typeof t.instanceCount=="number"&&(a.instanceCount=t.instanceCount);let o=t.data.index;if(o!==void 0){let d=kr(o.type,o.array);a.setIndex(new se(d,1))}let c=t.data.attributes;for(let d in c){let p=c[d],v;if(p.isInterleavedBufferAttribute){let m=i(t.data,p.data);v=new xs(m,p.itemSize,p.offset,p.normalized)}else{let m=kr(p.type,p.array);p.isInstancedBufferAttribute?v=new Yi(m,p.itemSize,p.normalized,p.meshPerAttribute):v=new se(m,p.itemSize,p.normalized)}p.name!==void 0&&(v.name=p.name),p.usage!==void 0&&v.setUsage(p.usage),p.gpuType!==void 0&&(v.gpuType=p.gpuType),a.setAttribute(d,v)}let l=t.data.morphAttributes;if(l)for(let d in l){let p=l[d],v=[];for(let m=0,g=p.length;m<g;m++){let y=p[m],A;if(y.isInterleavedBufferAttribute){let _=i(t.data,y.data);A=new xs(_,y.itemSize,y.offset,y.normalized)}else{let _=kr(y.type,y.array);A=new se(_,y.itemSize,y.normalized)}y.name!==void 0&&(A.name=y.name),y.usage!==void 0&&A.setUsage(y.usage),y.gpuType!==void 0&&(A.gpuType=y.gpuType),v.push(A)}a.morphAttributes[d]=v}t.data.morphTargetsRelative&&(a.morphTargetsRelative=!0);let f=t.data.groups||t.data.drawcalls||t.data.offsets;if(f!==void 0)for(let d=0,p=f.length;d!==p;++d){let v=f[d],m=v.count===null?1/0:v.count;a.addGroup(v.start,m,v.materialIndex)}let u=t.data.boundingSphere;return u!==void 0&&(a.boundingSphere=new en().fromJSON(u)),t.name&&(a.name=t.name),t.userData&&(a.userData=t.userData),a}},Of={},Hh=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=this.path===""?Aa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||a;let o=new ni(this.manager);o.setPriority(this.priority),o.setCache(this.cache),o.setPath(this.path),o.setRequestHeader(this.requestHeader),o.setWithCredentials(this.withCredentials),o.load(t,function(c){let l=null;try{l=JSON.parse(c)}catch(f){i!==void 0&&i(f),$t("ObjectLoader: Can't parse "+t+".",f.message);return}let h=l.metadata;if(h===void 0||h.type===void 0||h.type.toLowerCase()==="geometry"){i!==void 0&&i(new Error("THREE.ObjectLoader: Can't load "+t)),$t("ObjectLoader: Can't load "+t);return}r.parse(l,e)},n,i)}async loadAsync(t,e){let n=this,i=this.path===""?Aa.extractUrlBase(t):this.path;this.resourcePath=this.resourcePath||i;let r=new ni(this.manager);r.setPriority(this.priority),r.setCache(this.cache),r.setPath(this.path),r.setRequestHeader(this.requestHeader),r.setWithCredentials(this.withCredentials);let a=await r.loadAsync(t,e),o;try{o=JSON.parse(a)}catch(l){throw new Error("THREE.ObjectLoader: Can't parse "+t+". "+l.message)}let c=o.metadata;if(c===void 0||c.type===void 0||c.type.toLowerCase()==="geometry")throw new Error("THREE.ObjectLoader: Can't load "+t);return await n.parseAsync(o)}parse(t,e){let n=this.parseAnimations(t.animations),i=this.parseShapes(t.shapes),r=this.parseGeometries(t.geometries,i),a=this.parseImages(t.images,function(){e!==void 0&&e(l)}),o=this.parseTextures(t.textures,a),c=this.parseMaterials(t.materials,o),l=this.parseObject(t.object,r,c,o,n),h=this.parseSkeletons(t.skeletons,l);if(this.bindSkeletons(l,h),this.bindLightTargets(l),e!==void 0){let f=!1;for(let u in a)if(a[u].data instanceof HTMLImageElement){f=!0;break}f===!1&&e(l)}return l}async parseAsync(t){let e=this.parseAnimations(t.animations),n=this.parseShapes(t.shapes),i=this.parseGeometries(t.geometries,n),r=await this.parseImagesAsync(t.images),a=this.parseTextures(t.textures,r),o=this.parseMaterials(t.materials,a),c=this.parseObject(t.object,i,o,a,e),l=this.parseSkeletons(t.skeletons,c);return this.bindSkeletons(c,l),this.bindLightTargets(c),c}static registerGeometry(t,e){Of[t]=e}parseShapes(t){let e={};if(t!==void 0)for(let n=0,i=t.length;n<i;n++){let r=new bs().fromJSON(t[n]);e[r.uuid]=r}return e}parseSkeletons(t,e){let n={},i={};if(e.traverse(function(r){r.isBone&&(i[r.uuid]=r)}),t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=new er().fromJSON(t[r],i);n[o.uuid]=o}return n}parseGeometries(t,e){let n={};if(t!==void 0){let i=new xl;for(let r=0,a=t.length;r<a;r++){let o,c=t[r];switch(c.type){case"BufferGeometry":case"InstancedBufferGeometry":o=i.parse(c);break;default:c.type in om?o=om[c.type].fromJSON(c,e):c.type in Of?o=Of[c.type].fromJSON(c,e):It(`ObjectLoader: Unknown geometry type "${c.type}". Use .registerGeometry() before starting the deserialization process.`)}o.uuid=c.uuid,c.name!==void 0&&(o.name=c.name),c.userData!==void 0&&(o.userData=c.userData),n[c.uuid]=o}}return n}parseMaterials(t,e){let n={},i={};if(t!==void 0){let r=new ml;r.setTextures(e);for(let a=0,o=t.length;a<o;a++){let c=t[a];n[c.uuid]===void 0&&(n[c.uuid]=r.parse(c)),i[c.uuid]=n[c.uuid]}}return i}parseAnimations(t){let e={};if(t!==void 0)for(let n=0;n<t.length;n++){let i=t[n],r=Ts.parse(i);e[r.uuid]=r}return e}parseImages(t,e){let n=this,i={},r;function a(c){return c=n.manager.resolveURL(c),n.manager.itemStart(c),r.load(c,function(){n.manager.itemEnd(c)},void 0,function(){n.manager.itemError(c),n.manager.itemEnd(c)})}function o(c){if(typeof c=="string"){let l=c,h=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(l)?l:n.resourcePath+l;return a(h)}else return c.data?{data:kr(c.type,c.data),width:c.width,height:c.height}:null}if(t!==void 0&&t.length>0){let c=new _a(e);r=new Es(c),r.setPriority(this.priority),r.setCache(this.cache),r.setCrossOrigin(this.crossOrigin);for(let l=0,h=t.length;l<h;l++){let f=t[l],u=f.url;if(Array.isArray(u)){let d=[];for(let p=0,v=u.length;p<v;p++){let m=u[p],g=o(m);g!==null&&(g instanceof HTMLImageElement?d.push(g):d.push(new Xe(g.data,g.width,g.height)))}i[f.uuid]=new jn(d)}else{let d=o(f.url);i[f.uuid]=new jn(d)}}}return i}async parseImagesAsync(t){let e=this,n={},i;async function r(a){if(typeof a=="string"){let o=a,c=/^(\/\/)|([a-z]+:(\/\/)?)/i.test(o)?o:e.resourcePath+o;return await i.loadAsync(c)}else return a.data?{data:kr(a.type,a.data),width:a.width,height:a.height}:null}if(t!==void 0&&t.length>0){i=new Es(this.manager),i.setPriority(this.priority),i.setCache(this.cache),i.setCrossOrigin(this.crossOrigin);for(let a=0,o=t.length;a<o;a++){let c=t[a],l=c.url;if(Array.isArray(l)){let h=[];for(let f=0,u=l.length;f<u;f++){let d=l[f],p=await r(d);p!==null&&(p instanceof HTMLImageElement?h.push(p):h.push(new Xe(p.data,p.width,p.height)))}n[c.uuid]=new jn(h)}else{let h=await r(c.url);n[c.uuid]=new jn(h)}}}return n}parseTextures(t,e){function n(r,a){return typeof r=="number"?r:(It("ObjectLoader.parseTexture: Constant should be in numeric form.",r),a[r])}let i={};if(t!==void 0)for(let r=0,a=t.length;r<a;r++){let o=t[r];o.image===void 0&&It('ObjectLoader: No "image" specified for',o.uuid),e[o.image]===void 0&&It("ObjectLoader: Undefined image",o.image);let c=e[o.image],l=c.data,h;Array.isArray(l)?(h=new As,l.length===6&&(h.needsUpdate=!0)):(l&&l.data?h=new Xe:h=new $e,l&&(h.needsUpdate=!0)),h.source=c,h.uuid=o.uuid,o.name!==void 0&&(h.name=o.name),o.mapping!==void 0&&(h.mapping=n(o.mapping,Cx)),o.channel!==void 0&&(h.channel=o.channel),o.offset!==void 0&&h.offset.fromArray(o.offset),o.repeat!==void 0&&h.repeat.fromArray(o.repeat),o.center!==void 0&&h.center.fromArray(o.center),o.rotation!==void 0&&(h.rotation=o.rotation),o.wrap!==void 0&&(h.wrapS=n(o.wrap[0],vm),h.wrapT=n(o.wrap[1],vm)),o.format!==void 0&&(h.format=o.format),o.internalFormat!==void 0&&(h.internalFormat=o.internalFormat),o.type!==void 0&&(h.type=o.type),o.colorSpace!==void 0&&(h.colorSpace=o.colorSpace),o.minFilter!==void 0&&(h.minFilter=n(o.minFilter,xm)),o.magFilter!==void 0&&(h.magFilter=n(o.magFilter,xm)),o.anisotropy!==void 0&&(h.anisotropy=o.anisotropy),o.flipY!==void 0&&(h.flipY=o.flipY),o.generateMipmaps!==void 0&&(h.generateMipmaps=o.generateMipmaps),o.mipmapsAutoUpdate!==void 0&&(h.mipmapsAutoUpdate=o.mipmapsAutoUpdate),o.premultiplyAlpha!==void 0&&(h.premultiplyAlpha=o.premultiplyAlpha),o.unpackAlignment!==void 0&&(h.unpackAlignment=o.unpackAlignment),o.compareFunction!==void 0&&(h.compareFunction=o.compareFunction),o.normalized!==void 0&&(h.normalized=o.normalized),o.userData!==void 0&&(h.userData=o.userData),i[o.uuid]=h}return i}parseObject(t,e,n,i,r){let a;function o(u){return e[u]===void 0&&It("ObjectLoader: Undefined geometry",u),e[u]}function c(u){if(u!==void 0){if(Array.isArray(u)){let d=[];for(let p=0,v=u.length;p<v;p++){let m=u[p];n[m]===void 0&&It("ObjectLoader: Undefined material",m),d.push(n[m])}return d}return n[u]===void 0&&It("ObjectLoader: Undefined material",u),n[u]}}function l(u){return i[u]===void 0&&It("ObjectLoader: Undefined texture",u),i[u]}let h,f;switch(t.type){case"Scene":a=new Wn,t.background!==void 0&&(Number.isInteger(t.background)?a.background=new Bt(t.background):a.background=l(t.background)),t.environment!==void 0&&(a.environment=l(t.environment)),t.fog!==void 0&&(t.fog.type==="Fog"?a.fog=new yo(t.fog.color,t.fog.near,t.fog.far):t.fog.type==="FogExp2"&&(a.fog=new _o(t.fog.color,t.fog.density)),t.fog.name!==""&&(a.fog.name=t.fog.name)),t.backgroundBlurriness!==void 0&&(a.backgroundBlurriness=t.backgroundBlurriness),t.backgroundIntensity!==void 0&&(a.backgroundIntensity=t.backgroundIntensity),t.backgroundRotation!==void 0&&a.backgroundRotation.fromArray(t.backgroundRotation),t.environmentIntensity!==void 0&&(a.environmentIntensity=t.environmentIntensity),t.environmentRotation!==void 0&&a.environmentRotation.fromArray(t.environmentRotation);break;case"PerspectiveCamera":a=new Ke(t.fov,t.aspect,t.near,t.far),t.focus!==void 0&&(a.focus=t.focus),t.zoom!==void 0&&(a.zoom=t.zoom),t.filmGauge!==void 0&&(a.filmGauge=t.filmGauge),t.filmOffset!==void 0&&(a.filmOffset=t.filmOffset),t.view!==void 0&&(a.view=Object.assign({},t.view)),a.updateProjectionMatrix();break;case"OrthographicCamera":a=new Qi(t.left,t.right,t.top,t.bottom,t.near,t.far),t.zoom!==void 0&&(a.zoom=t.zoom),t.view!==void 0&&(a.view=Object.assign({},t.view)),a.updateProjectionMatrix();break;case"AmbientLight":a=new fl(t.color,t.intensity);break;case"DirectionalLight":a=new ul(t.color,t.intensity),a.target=t.target||"";break;case"PointLight":a=new hl(t.color,t.intensity,t.distance,t.decay);break;case"RectAreaLight":a=new dl(t.color,t.intensity,t.width,t.height);break;case"SpotLight":a=new cl(t.color,t.intensity,t.distance,t.angle,t.penumbra,t.decay),a.target=t.target||"",t.map!==void 0&&(a.map=l(t.map));break;case"HemisphereLight":a=new ll(t.color,t.groundColor,t.intensity);break;case"LightProbe":let u=new ya().fromArray(t.sh);a=new pl(u,t.intensity);break;case"SkinnedMesh":h=o(t.geometry),f=c(t.material),a=new _s(h,f),t.bindMode!==void 0&&(a.bindMode=t.bindMode),t.bindMatrix!==void 0&&a.bindMatrix.fromArray(t.bindMatrix),t.skeleton!==void 0&&(a.skeleton=t.skeleton);break;case"Mesh":h=o(t.geometry),f=c(t.material),a=new ve(h,f);break;case"InstancedMesh":h=o(t.geometry),f=c(t.material);let d=t.count,p=t.instanceMatrix,v=t.instanceColor;a=new So(h,f,d),a.instanceMatrix=new Yi(new Float32Array(p.array),16),v!==void 0&&(a.instanceColor=new Yi(new Float32Array(v.array),v.itemSize)),t.morphTexture!==void 0&&(a.morphTexture=l(t.morphTexture.uuid));break;case"BatchedMesh":h=o(t.geometry),f=c(t.material),a=new bo(t.maxInstanceCount,t.maxVertexCount,t.maxIndexCount,f),a.geometry=h,a.perObjectFrustumCulled=t.perObjectFrustumCulled,a.sortObjects=t.sortObjects,a._drawRanges=t.drawRanges,a._reservedRanges=t.reservedRanges,a._geometryInfo=t.geometryInfo.map(m=>{let g=null,y=null;return m.boundingBox!==void 0&&(g=new on().fromJSON(m.boundingBox)),m.boundingSphere!==void 0&&(y=new en().fromJSON(m.boundingSphere)),{...m,boundingBox:g,boundingSphere:y}}),a._instanceInfo=t.instanceInfo,a._availableInstanceIds=t.availableInstanceIds.slice().sort((m,g)=>m-g),a._availableGeometryIds=t.availableGeometryIds.slice().sort((m,g)=>m-g),a._nextIndexStart=t.nextIndexStart,a._nextVertexStart=t.nextVertexStart,a._geometryCount=t.geometryCount,a._maxInstanceCount=t.maxInstanceCount,a._maxVertexCount=t.maxVertexCount,a._maxIndexCount=t.maxIndexCount,a._geometryInitialized=t.geometryInitialized,a._matricesTexture=l(t.matricesTexture.uuid),a._indirectTexture=l(t.indirectTexture.uuid),t.colorsTexture!==void 0&&(a._colorsTexture=l(t.colorsTexture.uuid)),t.boundingSphere!==void 0&&(a.boundingSphere=new en().fromJSON(t.boundingSphere)),t.boundingBox!==void 0&&(a.boundingBox=new on().fromJSON(t.boundingBox));break;case"LOD":a=new Mo;break;case"Line":a=new gi(o(t.geometry),c(t.material));break;case"LineLoop":a=new wo(o(t.geometry),c(t.material));break;case"LineSegments":a=new qn(o(t.geometry),c(t.material));break;case"PointCloud":case"Points":a=new To(o(t.geometry),c(t.material));break;case"Sprite":a=new Ao(c(t.material)),t.center!==void 0&&a.center.fromArray(t.center);break;case"Group":a=new fn;break;case"Bone":a=new ys;break;default:a=new De}if(a.uuid=t.uuid,t.name!==void 0&&(a.name=t.name),t.pivot!==void 0&&(a.pivot=new R().fromArray(t.pivot)),t.matrix!==void 0?(a.matrix.fromArray(t.matrix),t.matrixAutoUpdate!==void 0&&(a.matrixAutoUpdate=t.matrixAutoUpdate),a.matrixAutoUpdate&&(a.matrix.decompose(a.position,a.quaternion,a.scale),a.pivot!==null&&a.position.copy(a.pivot).applyMatrix4(a.matrix).sub(a.pivot))):(t.position!==void 0&&a.position.fromArray(t.position),t.rotation!==void 0&&a.rotation.fromArray(t.rotation),t.quaternion!==void 0&&a.quaternion.fromArray(t.quaternion),t.scale!==void 0&&a.scale.fromArray(t.scale)),t.matrixWorldAutoUpdate!==void 0&&(a.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate),t.up!==void 0&&a.up.fromArray(t.up),t.morphTargetDictionary!==void 0&&(a.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),t.morphTargetInfluences!==void 0&&(a.morphTargetInfluences=t.morphTargetInfluences.slice()),t.castShadow!==void 0&&(a.castShadow=t.castShadow),t.receiveShadow!==void 0&&(a.receiveShadow=t.receiveShadow),t.shadow&&(t.shadow.intensity!==void 0&&(a.shadow.intensity=t.shadow.intensity),t.shadow.bias!==void 0&&(a.shadow.bias=t.shadow.bias),t.shadow.normalBias!==void 0&&(a.shadow.normalBias=t.shadow.normalBias),t.shadow.radius!==void 0&&(a.shadow.radius=t.shadow.radius),t.shadow.autoUpdate!==void 0&&(a.shadow.autoUpdate=t.shadow.autoUpdate),t.shadow.blurSamples!==void 0&&(a.shadow.blurSamples=t.shadow.blurSamples),t.shadow.focus!==void 0&&(a.shadow.focus=t.shadow.focus),t.shadow.aspect!==void 0&&(a.shadow.aspect=t.shadow.aspect),t.shadow.mapSize!==void 0&&a.shadow.mapSize.fromArray(t.shadow.mapSize),t.shadow.mapType!==void 0&&(a.shadow.mapType=t.shadow.mapType),t.shadow.camera!==void 0&&(a.shadow.camera=this.parseObject(t.shadow.camera))),t.visible!==void 0&&(a.visible=t.visible),t.frustumCulled!==void 0&&(a.frustumCulled=t.frustumCulled),t.renderOrder!==void 0&&(a.renderOrder=t.renderOrder),t.static!==void 0&&(a.static=t.static),t.count!==void 0&&(a.count=t.count),t.userData!==void 0&&(a.userData=t.userData),t.layers!==void 0&&(a.layers.mask=t.layers),t.children!==void 0){let u=t.children;for(let d=0;d<u.length;d++)a.add(this.parseObject(u[d],e,n,i,r))}if(t.animations!==void 0){let u=t.animations;for(let d=0;d<u.length;d++){let p=u[d];a.animations.push(r[p])}}if(t.type==="LOD"){t.autoUpdate!==void 0&&(a.autoUpdate=t.autoUpdate),t.transition!==void 0&&(a.transition=t.transition);let u=t.levels;for(let d=0;d<u.length;d++){let p=u[d],v=a.getObjectByProperty("uuid",p.object);v!==void 0&&a.addLevel(v,p.distance,p.hysteresis)}}return a}bindSkeletons(t,e){Object.keys(e).length!==0&&t.traverse(function(n){if(n.isSkinnedMesh===!0&&n.skeleton!==void 0){let i=e[n.skeleton];i===void 0?It("ObjectLoader: No skeleton found with UUID:",n.skeleton):n.bind(i,n.bindMatrix)}})}bindLightTargets(t){t.traverse(function(e){if(e.isDirectionalLight||e.isSpotLight){let n=e.target,i=t.getObjectByProperty("uuid",n);i!==void 0?e.target=i:e.target=new De}})}},Cx={UVMapping:Cl,CubeReflectionMapping:ii,CubeRefractionMapping:Di,EquirectangularReflectionMapping:ur,EquirectangularRefractionMapping:fr},vm={RepeatWrapping:Xi,ClampToEdgeWrapping:Dn,MirroredRepeatWrapping:Hr},xm={NearestFilter:Re,NearestMipmapNearestFilter:Ca,NearestMipmapLinearFilter:Rl,LinearFilter:Ae,LinearMipmapNearestFilter:Fu,LinearMipmapLinearFilter:Yn},Bf=new WeakMap,jh=class extends gn{constructor(t){super(t),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&It("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&It("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(t){return this.options=t,this}load(t,e,n,i){t===void 0&&(t=""),this.path!==void 0&&(t=this.path+t),t=this.manager.resolveURL(t);let r=this,a=di.get(`image-bitmap:${t}`);if(a!==void 0){if(r.manager.itemStart(t),a.then){a.then(l=>{Bf.has(a)===!0?(i&&i(Bf.get(a)),r.manager.itemError(t),r.manager.itemEnd(t)):(e&&e(l),r.manager.itemEnd(t))});return}setTimeout(function(){e&&e(a),r.manager.itemEnd(t)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(t,o).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(l){return di.add(`image-bitmap:${t}`,l),e&&e(l),r.manager.itemEnd(t),l}).catch(function(l){i&&i(l),Bf.set(c,l),di.remove(`image-bitmap:${t}`),r.manager.itemError(t),r.manager.itemEnd(t)});di.add(`image-bitmap:${t}`,c),r.manager.itemStart(t)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},ch,Ma=class{static getContext(){return ch===void 0&&(ch=new(window.AudioContext||window.webkitAudioContext)),ch}static setContext(t){ch=t}},Wh=class extends gn{constructor(t){super(t)}load(t,e,n,i){let r=this,a=new ni(this.manager);a.setPriority(this.priority),a.setCache(this.cache),a.setResponseType("arraybuffer"),a.setPath(this.path),a.setRequestHeader(this.requestHeader),a.setWithCredentials(this.withCredentials),a.load(t,function(c){try{let l=c.slice(0),h=Ma.getContext(),f=t+"#decode";r.manager.itemStart(f),h.decodeAudioData(l,function(u){e(u),r.manager.itemEnd(f)}).catch(function(u){o(u),r.manager.itemEnd(f)})}catch(l){o(l)}},n,i);function o(c){i?i(c):$t(c),r.manager.itemError(t)}}},_m=new Yt,ym=new Yt,Vs=new Yt,qh=class{constructor(){this.type="StereoCamera",this.aspect=1,this.eyeSep=.064,this.cameraL=new Ke,this.cameraL.layers.enable(1),this.cameraL.matrixAutoUpdate=!1,this.cameraR=new Ke,this.cameraR.layers.enable(2),this.cameraR.matrixAutoUpdate=!1,this._cache={focus:null,fov:null,aspect:null,near:null,far:null,zoom:null,eyeSep:null}}update(t){let e=this._cache;if(e.focus!==t.focus||e.fov!==t.fov||e.aspect!==t.aspect*this.aspect||e.near!==t.near||e.far!==t.far||e.zoom!==t.zoom||e.eyeSep!==this.eyeSep){e.focus=t.focus,e.fov=t.fov,e.aspect=t.aspect*this.aspect,e.near=t.near,e.far=t.far,e.zoom=t.zoom,e.eyeSep=this.eyeSep,Vs.copy(t.projectionMatrix);let i=e.eyeSep/2,r=i*e.near/e.focus,a=e.near*Math.tan(Xs*e.fov*.5)/e.zoom,o,c;ym.elements[12]=-i,_m.elements[12]=i,o=-a*e.aspect+r,c=a*e.aspect+r,Vs.elements[0]=2*e.near/(c-o),Vs.elements[8]=(c+o)/(c-o),this.cameraL.projectionMatrix.copy(Vs),o=-a*e.aspect-r,c=a*e.aspect-r,Vs.elements[0]=2*e.near/(c-o),Vs.elements[8]=(c+o)/(c-o),this.cameraR.projectionMatrix.copy(Vs)}this.cameraL.matrix.copy(t.matrixWorld).multiply(ym),this.cameraL.matrixWorldNeedsUpdate=!0,this.cameraR.matrix.copy(t.matrixWorld).multiply(_m),this.cameraR.matrixWorldNeedsUpdate=!0}},Ur=-90,Or=1,lr=class extends De{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Ke(Ur,Or,t,e);i.layers=this.layers,this.add(i);let r=new Ke(Ur,Or,t,e);r.layers=this.layers,this.add(r);let a=new Ke(Ur,Or,t,e);a.layers=this.layers,this.add(a);let o=new Ke(Ur,Or,t,e);o.layers=this.layers,this.add(o);let c=new Ke(Ur,Or,t,e);c.layers=this.layers,this.add(c);let l=new Ke(Ur,Or,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,i,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===Bn)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===ms)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,f=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let v=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=v,t.setRenderTarget(n,5,i),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(f,u,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},_l=class extends Ke{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}},yl=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(t){this._document=t,t.hidden!==void 0&&(this._pageVisibilityHandler=Rx.bind(this),t.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(t){return this._timescale=t,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(t){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(t!==void 0?t:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function Rx(){this._document.hidden===!1&&this.reset()}var Gs=new R,zf=new tn,Px=new R,Hs=new R,js=new R,Xh=class extends De{constructor(){super(),this.type="AudioListener",this.context=Ma.getContext(),this.gain=this.context.createGain(),this.gain.connect(this.context.destination),this.filter=null,this.timeDelta=0,this._timer=new yl}getInput(){return this.gain}removeFilter(){return this.filter!==null&&(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination),this.gain.connect(this.context.destination),this.filter=null),this}getFilter(){return this.filter}setFilter(t){return this.filter!==null?(this.gain.disconnect(this.filter),this.filter.disconnect(this.context.destination)):this.gain.disconnect(this.context.destination),this.filter=t,this.gain.connect(this.filter),this.filter.connect(this.context.destination),this}getMasterVolume(){return this.gain.gain.value}setMasterVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}updateMatrixWorld(t){super.updateMatrixWorld(t),this._timer.update();let e=this.context.listener;if(this.timeDelta=this._timer.getDelta(),this.matrixWorld.decompose(Gs,zf,Px),Hs.set(0,0,-1).applyQuaternion(zf),js.set(0,1,0).applyQuaternion(zf),e.positionX){let n=this.context.currentTime+this.timeDelta;e.positionX.linearRampToValueAtTime(Gs.x,n),e.positionY.linearRampToValueAtTime(Gs.y,n),e.positionZ.linearRampToValueAtTime(Gs.z,n),e.forwardX.linearRampToValueAtTime(Hs.x,n),e.forwardY.linearRampToValueAtTime(Hs.y,n),e.forwardZ.linearRampToValueAtTime(Hs.z,n),e.upX.linearRampToValueAtTime(js.x,n),e.upY.linearRampToValueAtTime(js.y,n),e.upZ.linearRampToValueAtTime(js.z,n)}else e.setPosition(Gs.x,Gs.y,Gs.z),e.setOrientation(Hs.x,Hs.y,Hs.z,js.x,js.y,js.z)}},Al=class extends De{constructor(t){super(),this.type="Audio",this.listener=t,this.context=t.context,this.gain=this.context.createGain(),this.gain.connect(t.getInput()),this.autoplay=!1,this.buffer=null,this.detune=0,this.loop=!1,this.loopStart=0,this.loopEnd=0,this.offset=0,this.duration=void 0,this.playbackRate=1,this.isPlaying=!1,this.hasPlaybackControl=!0,this.source=null,this.sourceType="empty",this._startedAt=0,this._progress=0,this._connected=!1,this.filters=[]}getOutput(){return this.gain}setNodeSource(t){return this.hasPlaybackControl=!1,this.sourceType="audioNode",this.source=t,this.connect(),this}setMediaElementSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaNode",this.source=this.context.createMediaElementSource(t),this.connect(),this}setMediaStreamSource(t){return this.hasPlaybackControl=!1,this.sourceType="mediaStreamNode",this.source=this.context.createMediaStreamSource(t),this.connect(),this}setBuffer(t){return this.buffer=t,this.sourceType="buffer",this.autoplay&&this.play(),this}play(t=0){if(this.isPlaying===!0){It("Audio: Audio is already playing.");return}if(this.hasPlaybackControl===!1){It("Audio: this Audio has no playback control.");return}this._startedAt=this.context.currentTime+t;let e=this.context.createBufferSource();return e.buffer=this.buffer,e.loop=this.loop,e.loopStart=this.loopStart,e.loopEnd=this.loopEnd,e.onended=this.onEnded.bind(this),e.start(this._startedAt,this._progress+this.offset,this.duration),this.isPlaying=!0,this.source=e,this.setDetune(this.detune),this.setPlaybackRate(this.playbackRate),this.connect()}pause(){if(this.hasPlaybackControl===!1){It("Audio: this Audio has no playback control.");return}return this.isPlaying===!0&&(this._progress+=Math.max(this.context.currentTime-this._startedAt,0)*this.playbackRate,this.loop===!0&&(this._progress=this._progress%(this.duration||this.buffer.duration)),this.source.stop(),this.source.onended=null,this.isPlaying=!1),this}stop(t=0){if(this.hasPlaybackControl===!1){It("Audio: this Audio has no playback control.");return}return this._progress=0,this.source!==null&&(this.source.stop(this.context.currentTime+t),this.source.onended=null),this.isPlaying=!1,this}connect(){if(this.filters.length>0){this.source.connect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].connect(this.filters[t]);this.filters[this.filters.length-1].connect(this.getOutput())}else this.source.connect(this.getOutput());return this._connected=!0,this}disconnect(){if(this._connected!==!1){if(this.filters.length>0){this.source.disconnect(this.filters[0]);for(let t=1,e=this.filters.length;t<e;t++)this.filters[t-1].disconnect(this.filters[t]);this.filters[this.filters.length-1].disconnect(this.getOutput())}else this.source.disconnect(this.getOutput());return this._connected=!1,this}}getFilters(){return this.filters}setFilters(t){return t||(t=[]),this._connected===!0?(this.disconnect(),this.filters=t.slice(),this.connect()):this.filters=t.slice(),this}setDetune(t){return this.detune=t,this.isPlaying===!0&&this.source.detune!==void 0&&this.source.detune.setTargetAtTime(this.detune,this.context.currentTime,.01),this}getDetune(){return this.detune}getFilter(){return this.getFilters()[0]}setFilter(t){return this.setFilters(t?[t]:[])}setPlaybackRate(t){if(this.hasPlaybackControl===!1){It("Audio: this Audio has no playback control.");return}return this.playbackRate=t,this.isPlaying===!0&&this.source.playbackRate.setTargetAtTime(this.playbackRate,this.context.currentTime,.01),this}getPlaybackRate(){return this.playbackRate}onEnded(){this.isPlaying=!1,this._progress=0}getLoop(){return this.hasPlaybackControl===!1?(It("Audio: this Audio has no playback control."),!1):this.loop}setLoop(t){if(this.hasPlaybackControl===!1){It("Audio: this Audio has no playback control.");return}return this.loop=t,this.isPlaying===!0&&(this.source.loop=this.loop),this}setLoopStart(t){return this.loopStart=t,this}setLoopEnd(t){return this.loopEnd=t,this}getVolume(){return this.gain.gain.value}setVolume(t){return this.gain.gain.setTargetAtTime(t,this.context.currentTime,.01),this}copy(t,e){return super.copy(t,e),t.sourceType!=="buffer"?(It("Audio: Audio source type cannot be copied."),this):(this.autoplay=t.autoplay,this.buffer=t.buffer,this.detune=t.detune,this.loop=t.loop,this.loopStart=t.loopStart,this.loopEnd=t.loopEnd,this.offset=t.offset,this.duration=t.duration,this.playbackRate=t.playbackRate,this.hasPlaybackControl=t.hasPlaybackControl,this.sourceType=t.sourceType,this.filters=t.filters.slice(),this)}clone(t){return new this.constructor(this.listener).copy(this,t)}},Ws=new R,Am=new tn,Ix=new R,qs=new R,$h=class extends Al{constructor(t){super(t),this.panner=this.context.createPanner(),this.panner.panningModel="HRTF",this.panner.connect(this.gain)}connect(){return super.connect(),this.panner.connect(this.gain),this}disconnect(){return super.disconnect(),this.panner.disconnect(this.gain),this}getOutput(){return this.panner}getRefDistance(){return this.panner.refDistance}setRefDistance(t){return this.panner.refDistance=t,this}getRolloffFactor(){return this.panner.rolloffFactor}setRolloffFactor(t){return this.panner.rolloffFactor=t,this}getDistanceModel(){return this.panner.distanceModel}setDistanceModel(t){return this.panner.distanceModel=t,this}getMaxDistance(){return this.panner.maxDistance}setMaxDistance(t){return this.panner.maxDistance=t,this}setDirectionalCone(t,e,n){return this.panner.coneInnerAngle=t,this.panner.coneOuterAngle=e,this.panner.coneOuterGain=n,this}updateMatrixWorld(t){if(super.updateMatrixWorld(t),this.hasPlaybackControl===!0&&this.isPlaying===!1)return;this.matrixWorld.decompose(Ws,Am,Ix),qs.set(0,0,1).applyQuaternion(Am);let e=this.panner;if(e.positionX){let n=this.context.currentTime+this.listener.timeDelta;e.positionX.linearRampToValueAtTime(Ws.x,n),e.positionY.linearRampToValueAtTime(Ws.y,n),e.positionZ.linearRampToValueAtTime(Ws.z,n),e.orientationX.linearRampToValueAtTime(qs.x,n),e.orientationY.linearRampToValueAtTime(qs.y,n),e.orientationZ.linearRampToValueAtTime(qs.z,n)}else e.setPosition(Ws.x,Ws.y,Ws.z),e.setOrientation(qs.x,qs.y,qs.z)}},Yh=class{constructor(t,e=2048){this.analyser=t.context.createAnalyser(),this.analyser.fftSize=e,this.data=new Uint8Array(this.analyser.frequencyBinCount),t.getOutput().connect(this.analyser)}getFrequencyData(){return this.analyser.getByteFrequencyData(this.data),this.data}getAverageFrequency(){let t=0,e=this.getFrequencyData();for(let n=0;n<e.length;n++)t+=e[n];return t/e.length}},Ml=class{constructor(t,e,n){this.binding=t,this.valueSize=n;let i,r,a;switch(e){case"quaternion":i=this._slerp,r=this._slerpAdditive,a=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,a=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,a=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=a,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(t,e){let n=this.buffer,i=this.valueSize,r=t*i+i,a=this.cumulativeWeight;if(a===0){for(let o=0;o!==i;++o)n[r+o]=n[o];a=e}else{a+=e;let o=e/a;this._mixBufferRegion(n,r,0,o,i)}this.cumulativeWeight=a}accumulateAdditive(t){let e=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(e,i,0,t,n),this.cumulativeWeightAdditive+=t}apply(t){let e=this.valueSize,n=this.buffer,i=t*e+e,r=this.cumulativeWeight,a=this.cumulativeWeightAdditive,o=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let c=e*this._origIndex;this._mixBufferRegion(n,i,c,1-r,e)}a>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*e,1,e);for(let c=e,l=e+e;c!==l;++c)if(n[c]!==n[c+e]){o.setValue(n,i);break}}saveOriginalState(){let t=this.binding,e=this.buffer,n=this.valueSize,i=n*this._origIndex;t.getValue(e,i);for(let r=n,a=i;r!==a;++r)e[r]=e[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let t=this.valueSize*3;this.binding.setValue(this.buffer,t)}_setAdditiveIdentityNumeric(){let t=this._addIndex*this.valueSize,e=t+this.valueSize;for(let n=t;n<e;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let t=this._origIndex*this.valueSize,e=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[e+n]=this.buffer[t+n]}_select(t,e,n,i,r){if(i>=.5)for(let a=0;a!==r;++a)t[e+a]=t[n+a]}_slerp(t,e,n,i){tn.slerpFlat(t,e,t,e,t,n,i)}_slerpAdditive(t,e,n,i,r){let a=this._workIndex*r;tn.multiplyQuaternionsFlat(t,a,t,e,t,n),tn.slerpFlat(t,e,t,e,t,a,i)}_lerp(t,e,n,i,r){let a=1-i;for(let o=0;o!==r;++o){let c=e+o;t[c]=t[c]*a+t[n+o]*i}}_lerpAdditive(t,e,n,i,r){for(let a=0;a!==r;++a){let o=e+a;t[o]=t[o]+t[n+a]*i}}},Vd="\\[\\]\\.:\\/",Lx=new RegExp("["+Vd+"]","g"),Gd="[^"+Vd+"]",Nx="[^"+Vd.replace("\\.","")+"]",Dx=/((?:WC+[\/:])*)/.source.replace("WC",Gd),Fx=/(WCOD+)?/.source.replace("WCOD",Nx),Ux=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Gd),Ox=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Gd),Bx=new RegExp("^"+Dx+Fx+Ux+Ox+"$"),zx=["material","materials","bones","map"],hh=["__proto__","constructor","prototype"],Qf=class{constructor(t,e,n){let i=n||Ne.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,i)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ne=class s{constructor(t,e,n){this.path=e,this.parsedPath=n||s.parseTrackName(e),this.node=s.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new s.Composite(t,e,n):new s(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Lx,"")}static parseTrackName(t){let e=Bx.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);zx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},i=n(t.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)t[e++]=n[i]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,i=e.propertyName,r=e.propertyIndex;if(t||(t=s.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){It("PropertyBinding: No target node found for track: "+this.path+".");return}if(hh.includes(n)||hh.includes(e.objectIndex)||hh.includes(i)||hh.includes(r)){$t("PropertyBinding: Can not bind to unsafe property for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){$t("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){$t("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){$t("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){$t("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){$t("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){$t("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){$t("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[i];if(a===void 0){let l=e.nodeName;$t("PropertyBinding: Trying to update property for track: "+l+"."+i+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!t.geometry){$t("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){$t("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}if(a[r]===void 0){$t("PropertyBinding: Trying to update property index for track: "+this.path+" but it wasn't found.",t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ne.Composite=Qf;Ne.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ne.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ne.prototype.GetterByBindingType=[Ne.prototype._getValue_direct,Ne.prototype._getValue_array,Ne.prototype._getValue_arrayElement,Ne.prototype._getValue_toArray];Ne.prototype.SetterByBindingTypeAndVersioning=[[Ne.prototype._setValue_direct,Ne.prototype._setValue_direct_setNeedsUpdate,Ne.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_array,Ne.prototype._setValue_array_setNeedsUpdate,Ne.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_arrayElement,Ne.prototype._setValue_arrayElement_setNeedsUpdate,Ne.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_fromArray,Ne.prototype._setValue_fromArray_setNeedsUpdate,Ne.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Zh=class{constructor(){this.isAnimationObjectGroup=!0,this.uuid=si(),this._objects=Array.prototype.slice.call(arguments),this.nCachedObjects_=0;let t={};this._indicesByUUID=t;for(let n=0,i=arguments.length;n!==i;++n)t[arguments[n].uuid]=n;this._paths=[],this._parsedPaths=[],this._bindings=[],this._bindingsIndicesByPath={};let e=this;this.stats={objects:{get total(){return e._objects.length},get inUse(){return this.total-e.nCachedObjects_}},get bindingsPerObject(){return e._bindings.length}}}add(){let t=this._objects,e=this._indicesByUUID,n=this._paths,i=this._parsedPaths,r=this._bindings,a=r.length,o,c=t.length,l=this.nCachedObjects_;for(let h=0,f=arguments.length;h!==f;++h){let u=arguments[h],d=u.uuid,p=e[d];if(p===void 0){p=c++,e[d]=p,t.push(u);for(let v=0,m=a;v!==m;++v)r[v].push(new Ne(u,n[v],i[v]))}else if(p<l){o=t[p];let v=--l,m=t[v];e[m.uuid]=p,t[p]=m,e[d]=v,t[v]=u;for(let g=0,y=a;g!==y;++g){let A=r[g],_=A[v],T=A[p];A[p]=_,T===void 0&&(T=new Ne(u,n[g],i[g])),A[v]=T}}else t[p]!==o&&$t("AnimationObjectGroup: Different objects with the same UUID detected. Clean the caches or recreate your infrastructure when reloading scenes.")}this.nCachedObjects_=l}remove(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_;for(let a=0,o=arguments.length;a!==o;++a){let c=arguments[a],l=c.uuid,h=e[l];if(h!==void 0&&h>=r){let f=r++,u=t[f];e[u.uuid]=h,t[h]=u,e[l]=f,t[f]=c;for(let d=0,p=i;d!==p;++d){let v=n[d],m=v[f],g=v[h];v[h]=m,v[f]=g}}}this.nCachedObjects_=r}uncache(){let t=this._objects,e=this._indicesByUUID,n=this._bindings,i=n.length,r=this.nCachedObjects_,a=t.length;for(let o=0,c=arguments.length;o!==c;++o){let l=arguments[o],h=l.uuid,f=e[h];if(f!==void 0)if(delete e[h],f<r){let u=--r,d=t[u],p=--a,v=t[p];f!==u&&(e[d.uuid]=f),t[f]=d,u!==p&&(e[v.uuid]=u),t[u]=v,t.pop();for(let m=0,g=i;m!==g;++m){let y=n[m],A=y[u],_=y[p];y[f]=A,y[u]=_,y.pop()}}else{let u=--a,d=t[u];f!==u&&(e[d.uuid]=f),t[f]=d,t.pop();for(let p=0,v=i;p!==v;++p){let m=n[p];m[f]=m[u],m.pop()}}}this.nCachedObjects_=r}subscribe_(t,e){let n=this._bindingsIndicesByPath,i=n[t],r=this._bindings;if(i!==void 0)return r[i];let a=this._paths,o=this._parsedPaths,c=this._objects,l=c.length,h=this.nCachedObjects_,f=new Array(l);i=r.length,n[t]=i,a.push(t),o.push(e),r.push(f);for(let u=h,d=c.length;u!==d;++u){let p=c[u];f[u]=new Ne(p,t,e)}return f}unsubscribe_(t){let e=this._bindingsIndicesByPath,n=e[t];if(n!==void 0){let i=this._paths,r=this._parsedPaths,a=this._bindings,o=a.length-1,c=a[o],l=i[o];e[l]=n,a[n]=c,a.pop(),r[n]=r[o],r.pop(),i[n]=i[o],i.pop()}}},Sl=class{constructor(t,e,n=null,i=e.blendMode){this._mixer=t,this._clip=e,this._localRoot=n,this.blendMode=i;let r=e.tracks,a=r.length,o=new Array(a),c={endingStart:fs,endingEnd:fs};for(let l=0;l!==a;++l){let h=r[l].createInterpolant(null);o[l]=h,h.settings=c}this._interpolantSettings=c,this._interpolants=o,this._propertyBindings=new Array(a),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=Sd,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(t){return this._startTime=t,this}setLoop(t,e){return this.loop=t,this.repetitions=e,this}setEffectiveWeight(t){return this.weight=t,this._effectiveWeight=this.enabled?t:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(t){return this._scheduleFading(t,0,1)}fadeOut(t){return this._scheduleFading(t,1,0)}crossFadeFrom(t,e,n=!1){if(t.fadeOut(e),this.fadeIn(e),n===!0){let i=this._clip.duration,r=t._clip.duration,a=r/i,o=i/r;t._restoreTimeScale=t.timeScale,this._restoreTimeScale=this.timeScale,t.warp(1,a,e),this.warp(o,1,e)}return this}crossFadeTo(t,e,n=!1){return t.crossFadeFrom(this,e,n)}stopFading(){let t=this._weightInterpolant;return t!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this}setEffectiveTimeScale(t){return this.timeScale=t,this._effectiveTimeScale=this.paused?0:t,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(t){return this.timeScale=this._clip.duration/t,this.stopWarping()}syncWith(t){return this.time=t.time,this.timeScale=t.timeScale,this.stopWarping()}halt(t){return this.warp(this._effectiveTimeScale,0,t)}warp(t,e,n){let i=this._mixer,r=i.time,a=this.timeScale,o=this._timeScaleInterpolant;o===null&&(o=i._lendControlInterpolant(),this._timeScaleInterpolant=o);let c=o.parameterPositions,l=o.sampleValues;return c[0]=r,c[1]=r+n,l[0]=t/a,l[1]=e/a,this}stopWarping(){let t=this._timeScaleInterpolant;return t!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(t)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(t,e,n,i){if(!this.enabled){this._updateWeight(t);return}let r=this._startTime;if(r!==null){let c=(t-r)*n;c<0||n===0?e=0:(this._startTime=null,e=n*c)}e*=this._updateTimeScale(t);let a=this._updateTime(e),o=this._updateWeight(t);if(o>0){let c=this._interpolants,l=this._propertyBindings;switch(this.blendMode){case Gu:for(let h=0,f=c.length;h!==f;++h)c[h].evaluate(a),l[h].accumulateAdditive(o);break;case fc:default:for(let h=0,f=c.length;h!==f;++h)c[h].evaluate(a),l[h].accumulate(i,o)}}}_updateWeight(t){let e=0;if(this.enabled){e=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=e,e}_updateTimeScale(t){let e=0;if(!this.paused){e=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(t)[0];e*=i,t>n.parameterPositions[1]&&(e===0?this.paused=!0:(this._restoreTimeScale!==null&&(e=this._restoreTimeScale),this.timeScale=e),this.stopWarping())}}return this._effectiveTimeScale=e,e}_updateTime(t){let e=this._clip.duration,n=this.loop,i=this.time+t,r=this._loopCount,a=n===bd;if(t===0)return r===-1?i:a&&(r&1)===1?e-i:i;if(n===Md){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));t:{if(i>=e)i=e;else if(i<0)i=0;else{this.time=i;break t}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t<0?-1:1})}}else{if(r===-1&&(t>=0?(r=0,this._setEndings(!0,this.repetitions===0,a)):this._setEndings(this.repetitions===0,!0,a)),i>=e||i<0){let o=Math.floor(i/e);i-=e*o,r+=Math.abs(o);let c=this.repetitions-r;if(c<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=t>0?e:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:t>0?1:-1});else{if(c===1){let l=t<0;this._setEndings(l,!l,a)}else this._setEndings(!1,!1,a);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:o})}}else this._loopCount=r,this.time=i;if(a&&(r&1)===1)return e-i}return i}_setEndings(t,e,n){let i=this._interpolantSettings,r=i.endingStart,a=i.endingEnd;if(n?(i.endingStart=ds,i.endingEnd=ds):(t?i.endingStart=this.zeroSlopeAtStart?ds:fs:i.endingStart=Wr,e?i.endingEnd=this.zeroSlopeAtEnd?ds:fs:i.endingEnd=Wr),i.endingStart!==r||i.endingEnd!==a){let o=this._interpolants;for(let c=0,l=o.length;c!==l;++c)o[c]._cachedIndex=0}}_scheduleFading(t,e,n){let i=this._mixer,r=i.time,a=this._weightInterpolant;a===null&&(a=i._lendControlInterpolant(),this._weightInterpolant=a);let o=a.parameterPositions,c=a.sampleValues;return o[0]=r,c[0]=e,o[1]=r+t,c[1]=n,this}},kx=new Float32Array(1),Jh=class extends zn{constructor(t){super(),this._root=t,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(t,e){let n=t._localRoot||this._root,i=t._clip.tracks,r=i.length,a=t._propertyBindings,o=t._interpolants,c=n.uuid,l=this._bindingsByRootAndName,h=l.get(c);h===void 0&&(h=new Map,l.set(c,h));for(let f=0;f!==r;++f){let u=i[f],d=u.name,p=h.get(d);if(p!==void 0)++p.referenceCount,a[f]=p;else{if(p=a[f],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,c,d));continue}let v=e&&e._propertyBindings[f].binding.parsedPath;p=new Ml(Ne.create(n,d,v),u.ValueTypeName,u.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,c,d),a[f]=p}o[f].resultBuffer=p.buffer}}_activateAction(t){if(!this._isActiveAction(t)){if(t._cacheIndex===null){let n=(t._localRoot||this._root).uuid,i=t._clip.uuid,r=this._actionsByClip.get(i);this._bindAction(t,r&&r.knownActions[0]),this._addInactiveAction(t,i,n)}let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(t)}}_deactivateAction(t){if(this._isActiveAction(t)){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(t)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip=new Map,this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName=new Map,this._controlInterpolants=[],this._nActiveControlInterpolants=0;let t=this;this.stats={actions:{get total(){return t._actions.length},get inUse(){return t._nActiveActions}},bindings:{get total(){return t._bindings.length},get inUse(){return t._nActiveBindings}},controlInterpolants:{get total(){return t._controlInterpolants.length},get inUse(){return t._nActiveControlInterpolants}}}}_isActiveAction(t){let e=t._cacheIndex;return e!==null&&e<this._nActiveActions}_addInactiveAction(t,e,n){let i=this._actions,r=this._actionsByClip,a=r.get(e);if(a===void 0)a={knownActions:[t],actionByRoot:new Map},t._byClipCacheIndex=0,r.set(e,a);else{let o=a.knownActions;t._byClipCacheIndex=o.length,o.push(t)}t._cacheIndex=i.length,i.push(t),a.actionByRoot.set(n,t)}_removeInactiveAction(t){let e=this._actions,n=e[e.length-1],i=t._cacheIndex;n._cacheIndex=i,e[i]=n,e.pop(),t._cacheIndex=null;let r=t._clip.uuid,a=this._actionsByClip,o=a.get(r),c=o.knownActions,l=c[c.length-1],h=t._byClipCacheIndex;l._byClipCacheIndex=h,c[h]=l,c.pop(),t._byClipCacheIndex=null;let f=o.actionByRoot,u=(t._localRoot||this._root).uuid;f.delete(u),c.length===0&&a.delete(r),this._removeInactiveBindingsForAction(t)}_removeInactiveBindingsForAction(t){let e=t._propertyBindings;for(let n=0,i=e.length;n!==i;++n){let r=e[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(t){let e=this._actions,n=t._cacheIndex,i=this._nActiveActions++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackAction(t){let e=this._actions,n=t._cacheIndex,i=--this._nActiveActions,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_addInactiveBinding(t,e,n){let i=this._bindingsByRootAndName,r=this._bindings,a=i.get(e);a===void 0&&(a=new Map,i.set(e,a)),a.set(n,t),t._cacheIndex=r.length,r.push(t)}_removeInactiveBinding(t){let e=this._bindings,n=t.binding,i=n.rootNode.uuid,r=n.path,a=this._bindingsByRootAndName,o=a.get(i),c=e[e.length-1],l=t._cacheIndex;c._cacheIndex=l,e[l]=c,e.pop(),o.delete(r),o.size===0&&a.delete(i)}_lendBinding(t){let e=this._bindings,n=t._cacheIndex,i=this._nActiveBindings++,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_takeBackBinding(t){let e=this._bindings,n=t._cacheIndex,i=--this._nActiveBindings,r=e[i];t._cacheIndex=i,e[i]=t,r._cacheIndex=n,e[n]=r}_lendControlInterpolant(){let t=this._controlInterpolants,e=this._nActiveControlInterpolants++,n=t[e];return n===void 0&&(n=new ga(new Float32Array(2),new Float32Array(2),1,kx),n.__cacheIndex=e,t[e]=n),n}_takeBackControlInterpolant(t){let e=this._controlInterpolants,n=t.__cacheIndex,i=--this._nActiveControlInterpolants,r=e[i];t.__cacheIndex=i,e[i]=t,r.__cacheIndex=n,e[n]=r}clipAction(t,e,n){let i=e||this._root,r=i.uuid,a=typeof t=="string"?Ts.findByName(i,t):t,o=a!==null?a.uuid:t,c=this._actionsByClip.get(o),l=null;if(n===void 0&&(a!==null?n=a.blendMode:n=fc),c!==void 0){let f=c.actionByRoot.get(r);if(f!==void 0&&f.blendMode===n)return f;l=c.knownActions[0],a===null&&(a=l._clip)}if(a===null)return null;let h=new Sl(this,a,e,n);return this._bindAction(h,l),this._addInactiveAction(h,o,r),h}existingAction(t,e){let n=e||this._root,i=n.uuid,r=typeof t=="string"?Ts.findByName(n,t):t,a=r?r.uuid:t,o=this._actionsByClip.get(a);return o!==void 0&&o.actionByRoot.get(i)||null}stopAllAction(){let t=this._actions,e=this._nActiveActions;for(let n=e-1;n>=0;--n)t[n].stop();return this}update(t){t*=this.timeScale;let e=this._actions,n=this._nActiveActions,i=this.time+=t,r=Math.sign(t),a=this._accuIndex^=1;for(let l=0;l!==n;++l)e[l]._update(i,t,r,a);let o=this._bindings,c=this._nActiveBindings;for(let l=0;l!==c;++l)o[l].apply(a);return this}setTime(t){this.time=0;for(let e=0;e<this._actions.length;e++)this._actions[e].time=0,this._actions[e]._loopCount=-1;return this.update(t)}getRoot(){return this._root}uncacheClip(t){let e=this._actions,n=t.uuid,i=this._actionsByClip,r=i.get(n);if(r!==void 0){let a=r.knownActions;for(let o=0,c=a.length;o!==c;++o){let l=a[o];this._deactivateAction(l);let h=l._cacheIndex,f=e[e.length-1];l._cacheIndex=null,l._byClipCacheIndex=null,f._cacheIndex=h,e[h]=f,e.pop(),this._removeInactiveBindingsForAction(l)}i.delete(n)}}uncacheRoot(t){let e=t.uuid,n=this._actionsByClip;for(let a of n.values()){let o=a.actionByRoot.get(e);o!==void 0&&(this._deactivateAction(o),this._removeInactiveAction(o))}let i=this._bindingsByRootAndName,r=i.get(e);if(r!==void 0)for(let a of r.values())a.restoreOriginalState(),this._removeInactiveBinding(a)}uncacheAction(t,e){let n=this.existingAction(t,e);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}},Kh=class extends Yr{constructor(t=1,e=1,n=1,i={}){super(t,e,i),this.isRenderTarget3D=!0,this.depth=n;for(let r=0;r<this.textures.length;r++){let a=new mi(null,t,e,n);a.isRenderTargetTexture=!0,a.renderTarget=this,this.textures[r]=a}this._setTextureOptions(i)}},Qh=class s{constructor(t){this.value=t}clone(){return new s(this.value.clone===void 0?this.value:this.value.clone())}},Vx=0,tu=class extends zn{constructor(){super(),this.isUniformsGroup=!0,Object.defineProperty(this,"id",{value:Vx++}),this.name="",this.usage=dc,this.uniforms=[]}add(t){return this.uniforms.push(t),this}remove(t){let e=this.uniforms.indexOf(t);return e!==-1&&this.uniforms.splice(e,1),this}setName(t){return this.name=t,this}setUsage(t){return this.usage=t,this}dispose(){this.dispatchEvent({type:"dispose"})}copy(t){this.name=t.name,this.usage=t.usage;let e=t.uniforms;this.uniforms.length=0;for(let n=0,i=e.length;n<i;n++){let r=e[n];Array.isArray(r)?this.uniforms.push(r.map(a=>a.clone())):this.uniforms.push(r.clone())}return this}clone(){return new this.constructor().copy(this)}},eu=class{constructor(t,e,n,i,r,a=!1){this.isGLBufferAttribute=!0,this.name="",this.buffer=t,this.type=e,this.itemSize=n,this.elementSize=i,this.count=r,this.normalized=a,this.version=0}set needsUpdate(t){t===!0&&this.version++}setBuffer(t){return this.buffer=t,this}setType(t,e){return this.type=t,this.elementSize=e,this}setItemSize(t){return this.itemSize=t,this}setCount(t){return this.count=t,this}},Mm=new Yt,nu=class{constructor(t,e,n=0,i=1/0){this.ray=new $i(t,e),this.near=n,this.far=i,this.camera=null,this.layers=new Ks,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,e.projectionMatrix.elements[14]).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):$t("Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return Mm.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(Mm),this}intersectObject(t,e=!0,n=[]){return td(t,this,n,e),n.sort(Sm),n}intersectObjects(t,e=!0,n=[]){for(let i=0,r=t.length;i<r;i++)td(t[i],this,n,e);return n.sort(Sm),n}};function Sm(s,t){return s.distance-t.distance}function td(s,t,e,n){let i=!0;if(s.layers.test(t.layers)&&s.raycast(t,e)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let a=0,o=r.length;a<o;a++)td(r[a],t,e,!0)}}var iu=class{constructor(t=!0){this.autoStart=t,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,It("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let t=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let e=performance.now();t=(e-this.oldTime)/1e3,this.oldTime=e,this.elapsedTime+=t}return t}},su=class{constructor(t=1,e=0,n=0){this.radius=t,this.phi=e,this.theta=n}set(t,e,n){return this.radius=t,this.phi=e,this.theta=n,this}copy(t){return this.radius=t.radius,this.phi=t.phi,this.theta=t.theta,this}makeSafe(){return this.phi=oe(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+e*e+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(t,n),this.phi=Math.acos(oe(e/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}},ru=class{constructor(t=1,e=0,n=0){this.radius=t,this.theta=e,this.y=n}set(t,e,n){return this.radius=t,this.theta=e,this.y=n,this}copy(t){return this.radius=t.radius,this.theta=t.theta,this.y=t.y,this}setFromVector3(t){return this.setFromCartesianCoords(t.x,t.y,t.z)}setFromCartesianCoords(t,e,n){return this.radius=Math.sqrt(t*t+n*n),this.theta=Math.atan2(t,n),this.y=e,this}clone(){return new this.constructor().copy(this)}},au=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,i){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,i){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=i,this}},bm=new ct,bl=class{constructor(t=new ct(1/0,1/0),e=new ct(-1/0,-1/0)){this.isBox2=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=bm.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=1/0,this.max.x=this.max.y=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y}getCenter(t){return this.isEmpty()?t.set(0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,bm).distanceTo(t)}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},wm=new R,uh=new R,Br=new R,zr=new R,kf=new R,Gx=new R,Hx=new R,ou=class{constructor(t=new R,e=new R){this.start=t,this.end=e}set(t,e){return this.start.copy(t),this.end.copy(e),this}copy(t){return this.start.copy(t.start),this.end.copy(t.end),this}getCenter(t){return t.addVectors(this.start,this.end).multiplyScalar(.5)}delta(t){return t.subVectors(this.end,this.start)}distanceSq(){return this.start.distanceToSquared(this.end)}distance(){return this.start.distanceTo(this.end)}at(t,e){return this.delta(e).multiplyScalar(t).add(this.start)}closestPointToPointParameter(t,e){wm.subVectors(t,this.start),uh.subVectors(this.end,this.start);let n=uh.dot(uh);if(n===0)return 0;let r=uh.dot(wm)/n;return e&&(r=oe(r,0,1)),r}closestPointToPoint(t,e,n){let i=this.closestPointToPointParameter(t,e);return this.delta(n).multiplyScalar(i).add(this.start)}distanceSqToLine3(t,e=Gx,n=Hx){let i=10000000000000001e-32,r,a,o=this.start,c=t.start,l=this.end,h=t.end;Br.subVectors(l,o),zr.subVectors(h,c),kf.subVectors(o,c);let f=Br.dot(Br),u=zr.dot(zr),d=zr.dot(kf);if(f<=i&&u<=i)return e.copy(o),n.copy(c),e.distanceToSquared(n);if(f<=i)r=0,a=d/u,a=oe(a,0,1);else{let p=Br.dot(kf);if(u<=i)a=0,r=oe(-p/f,0,1);else{let v=Br.dot(zr),m=f*u-v*v;m!==0?r=oe((v*d-p*u)/m,0,1):r=0,a=(v*r+d)/u,a<0?(a=0,r=oe(-p/f,0,1)):a>1&&(a=1,r=oe((v-p)/f,0,1))}}return e.copy(o).addScaledVector(Br,r),n.copy(c).addScaledVector(zr,a),e.distanceToSquared(n)}applyMatrix4(t){return this.start.applyMatrix4(t),this.end.applyMatrix4(t),this}equals(t){return t.start.equals(this.start)&&t.end.equals(this.end)}clone(){return new this.constructor().copy(this)}},Tm=new R,lu=class extends De{constructor(t,e){super(),this.light=t,this.matrixAutoUpdate=!1,this.color=e,this.type="SpotLightHelper";let n=new ae,i=[0,0,0,0,0,1,0,0,0,1,0,1,0,0,0,-1,0,1,0,0,0,0,1,1,0,0,0,0,-1,1];for(let a=0,o=1,c=32;a<c;a++,o++){let l=a/c*Math.PI*2,h=o/c*Math.PI*2;i.push(Math.cos(l),Math.sin(l),1,Math.cos(h),Math.sin(h),1)}n.setAttribute("position",new Gt(i,3));let r=new dn({fog:!1,toneMapped:!1});this.cone=new qn(n,r),this.add(this.cone),this.update()}dispose(){super.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}update(){this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),this.parent?(this.parent.updateWorldMatrix(!0),this.matrix.copy(this.parent.matrixWorld).invert().multiply(this.light.matrixWorld)):this.matrix.copy(this.light.matrixWorld),this.matrixWorldNeedsUpdate=!0;let t=this.light.distance?this.light.distance:1e3,e=t*Math.tan(this.light.angle);this.cone.scale.set(e,e,t),Tm.setFromMatrixPosition(this.light.target.matrixWorld),this.cone.lookAt(Tm),this.color!==void 0?this.cone.material.color.set(this.color):this.cone.material.color.copy(this.light.color)}},us=new R,fh=new Yt,Vf=new Yt,cu=class extends qn{constructor(t){let e=G0(t),n=new ae,i=[],r=[];for(let l=0;l<e.length;l++){let h=e[l];h.parent&&h.parent.isBone&&(i.push(0,0,0),i.push(0,0,0),r.push(0,0,0),r.push(0,0,0))}n.setAttribute("position",new Gt(i,3)),n.setAttribute("color",new Gt(r,3));let a=new dn({vertexColors:!0,depthTest:!1,depthWrite:!1,toneMapped:!1,transparent:!0});super(n,a),this.isSkeletonHelper=!0,this.type="SkeletonHelper",this.root=t,this.bones=e,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1;let o=new Bt(255),c=new Bt(65280);this.setColors(o,c)}updateMatrixWorld(t){let e=this.bones,n=this.geometry,i=n.getAttribute("position");Vf.copy(this.root.matrixWorld).invert();for(let r=0,a=0;r<e.length;r++){let o=e[r];o.parent&&o.parent.isBone&&(fh.multiplyMatrices(Vf,o.matrixWorld),us.setFromMatrixPosition(fh),i.setXYZ(a,us.x,us.y,us.z),fh.multiplyMatrices(Vf,o.parent.matrixWorld),us.setFromMatrixPosition(fh),i.setXYZ(a+1,us.x,us.y,us.z),a+=2)}n.getAttribute("position").needsUpdate=!0,super.updateMatrixWorld(t)}setColors(t,e){let i=this.geometry.getAttribute("color");for(let r=0;r<i.count;r+=2)i.setXYZ(r,t.r,t.g,t.b),i.setXYZ(r+1,e.r,e.g,e.b);return i.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function G0(s){let t=[];s.isBone===!0&&t.push(s);for(let e=0;e<s.children.length;e++)t.push(...G0(s.children[e]));return t}var hu=class extends ve{constructor(t,e,n){let i=new ws(e,4,2),r=new Ci({wireframe:!0,fog:!1,toneMapped:!1});super(i,r),this.light=t,this.color=n,this.type="PointLightHelper",this.matrix=this.light.matrixWorld,this.matrixAutoUpdate=!1,this.update()}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.color!==void 0?this.material.color.set(this.color):this.material.color.copy(this.light.color)}},jx=new R,Em=new Bt,Cm=new Bt,uu=class extends De{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="HemisphereLightHelper";let i=new ua(e);i.rotateY(Math.PI*.5),this.material=new Ci({wireframe:!0,fog:!1,toneMapped:!1}),this.color===void 0&&(this.material.vertexColors=!0);let r=i.getAttribute("position"),a=new Float32Array(r.count*3);i.setAttribute("color",new se(a,3)),this.add(new ve(i,this.material)),this.update()}dispose(){super.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}update(){let t=this.children[0];if(this.color!==void 0)this.material.color.set(this.color);else{let e=t.geometry.getAttribute("color");Em.copy(this.light.color),Cm.copy(this.light.groundColor);for(let n=0,i=e.count;n<i;n++){let r=n<i/2?Em:Cm;e.setXYZ(n,r.r,r.g,r.b)}e.needsUpdate=!0}this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),t.lookAt(jx.setFromMatrixPosition(this.light.matrixWorld).negate())}},fu=class extends qn{constructor(t=10,e=10,n=4473924,i=8947848){n=new Bt(n),i=new Bt(i);let r=e/2,a=t/e,o=t/2,c=[],l=[];for(let u=0,d=0,p=-o;u<=e;u++,p+=a){c.push(-o,0,p,o,0,p),c.push(p,0,-o,p,0,o);let v=u===r?n:i;v.toArray(l,d),d+=3,v.toArray(l,d),d+=3,v.toArray(l,d),d+=3,v.toArray(l,d),d+=3}let h=new ae;h.setAttribute("position",new Gt(c,3)),h.setAttribute("color",new Gt(l,3));let f=new dn({vertexColors:!0,toneMapped:!1});super(h,f),this.type="GridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},du=class extends qn{constructor(t=10,e=16,n=8,i=64,r=4473924,a=8947848){r=new Bt(r),a=new Bt(a);let o=[],c=[];if(e>1)for(let f=0;f<e;f++){let u=f/e*(Math.PI*2),d=Math.sin(u)*t,p=Math.cos(u)*t;o.push(0,0,0),o.push(d,0,p);let v=f&1?r:a;c.push(v.r,v.g,v.b),c.push(v.r,v.g,v.b)}for(let f=0;f<n;f++){let u=f&1?r:a,d=t-t/n*f;for(let p=0;p<i;p++){let v=p/i*(Math.PI*2),m=Math.sin(v)*d,g=Math.cos(v)*d;o.push(m,0,g),c.push(u.r,u.g,u.b),v=(p+1)/i*(Math.PI*2),m=Math.sin(v)*d,g=Math.cos(v)*d,o.push(m,0,g),c.push(u.r,u.g,u.b)}}let l=new ae;l.setAttribute("position",new Gt(o,3)),l.setAttribute("color",new Gt(c,3));let h=new dn({vertexColors:!0,toneMapped:!1});super(l,h),this.type="PolarGridHelper"}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Rm=new R,dh=new R,Pm=new R,pu=class extends De{constructor(t,e,n){super(),this.light=t,this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.color=n,this.type="DirectionalLightHelper",e===void 0&&(e=1);let i=new ae;i.setAttribute("position",new Gt([-e,e,0,e,e,0,e,-e,0,-e,-e,0,-e,e,0],3));let r=new dn({fog:!1,toneMapped:!1});this.lightPlane=new gi(i,r),this.add(this.lightPlane),i=new ae,i.setAttribute("position",new Gt([0,0,0,0,0,1],3)),this.targetLine=new gi(i,r),this.add(this.targetLine),this.update()}dispose(){super.dispose(),this.lightPlane.geometry.dispose(),this.lightPlane.material.dispose(),this.targetLine.geometry.dispose(),this.targetLine.material.dispose()}update(){this.matrixWorldNeedsUpdate=!0,this.light.updateWorldMatrix(!0,!1),this.light.target.updateWorldMatrix(!0,!1),Rm.setFromMatrixPosition(this.light.matrixWorld),dh.setFromMatrixPosition(this.light.target.matrixWorld),Pm.subVectors(dh,Rm),this.lightPlane.lookAt(dh),this.color!==void 0?(this.lightPlane.material.color.set(this.color),this.targetLine.material.color.set(this.color)):(this.lightPlane.material.color.copy(this.light.color),this.targetLine.material.color.copy(this.light.color)),this.targetLine.lookAt(dh),this.targetLine.scale.z=Pm.length()}},ph=new R,qe=new Ki,mu=class extends qn{constructor(t){let e=new ae,n=new dn({color:16777215,vertexColors:!0,toneMapped:!1}),i=[],r=[],a={};o("n1","n2"),o("n2","n4"),o("n4","n3"),o("n3","n1"),o("f1","f2"),o("f2","f4"),o("f4","f3"),o("f3","f1"),o("n1","f1"),o("n2","f2"),o("n3","f3"),o("n4","f4"),o("p","n1"),o("p","n2"),o("p","n3"),o("p","n4"),o("u1","u2"),o("u2","u3"),o("u3","u1"),o("c","t"),o("p","c"),o("cn1","cn2"),o("cn3","cn4"),o("cf1","cf2"),o("cf3","cf4");function o(p,v){c(p),c(v)}function c(p){i.push(0,0,0),r.push(0,0,0),a[p]===void 0&&(a[p]=[]),a[p].push(i.length/3-1)}e.setAttribute("position",new Gt(i,3)),e.setAttribute("color",new Gt(r,3)),super(e,n),this.type="CameraHelper",this.camera=t,this.camera.updateProjectionMatrix&&this.camera.updateProjectionMatrix(),this.matrix=t.matrixWorld,this.matrixAutoUpdate=!1,this.pointMap=a,this.update();let l=new Bt(16755200),h=new Bt(16711680),f=new Bt(43775),u=new Bt(16777215),d=new Bt(3355443);this.setColors(l,h,f,u,d)}setColors(t,e,n,i,r){let o=this.geometry.getAttribute("color");return o.setXYZ(0,t.r,t.g,t.b),o.setXYZ(1,t.r,t.g,t.b),o.setXYZ(2,t.r,t.g,t.b),o.setXYZ(3,t.r,t.g,t.b),o.setXYZ(4,t.r,t.g,t.b),o.setXYZ(5,t.r,t.g,t.b),o.setXYZ(6,t.r,t.g,t.b),o.setXYZ(7,t.r,t.g,t.b),o.setXYZ(8,t.r,t.g,t.b),o.setXYZ(9,t.r,t.g,t.b),o.setXYZ(10,t.r,t.g,t.b),o.setXYZ(11,t.r,t.g,t.b),o.setXYZ(12,t.r,t.g,t.b),o.setXYZ(13,t.r,t.g,t.b),o.setXYZ(14,t.r,t.g,t.b),o.setXYZ(15,t.r,t.g,t.b),o.setXYZ(16,t.r,t.g,t.b),o.setXYZ(17,t.r,t.g,t.b),o.setXYZ(18,t.r,t.g,t.b),o.setXYZ(19,t.r,t.g,t.b),o.setXYZ(20,t.r,t.g,t.b),o.setXYZ(21,t.r,t.g,t.b),o.setXYZ(22,t.r,t.g,t.b),o.setXYZ(23,t.r,t.g,t.b),o.setXYZ(24,e.r,e.g,e.b),o.setXYZ(25,e.r,e.g,e.b),o.setXYZ(26,e.r,e.g,e.b),o.setXYZ(27,e.r,e.g,e.b),o.setXYZ(28,e.r,e.g,e.b),o.setXYZ(29,e.r,e.g,e.b),o.setXYZ(30,e.r,e.g,e.b),o.setXYZ(31,e.r,e.g,e.b),o.setXYZ(32,n.r,n.g,n.b),o.setXYZ(33,n.r,n.g,n.b),o.setXYZ(34,n.r,n.g,n.b),o.setXYZ(35,n.r,n.g,n.b),o.setXYZ(36,n.r,n.g,n.b),o.setXYZ(37,n.r,n.g,n.b),o.setXYZ(38,i.r,i.g,i.b),o.setXYZ(39,i.r,i.g,i.b),o.setXYZ(40,r.r,r.g,r.b),o.setXYZ(41,r.r,r.g,r.b),o.setXYZ(42,r.r,r.g,r.b),o.setXYZ(43,r.r,r.g,r.b),o.setXYZ(44,r.r,r.g,r.b),o.setXYZ(45,r.r,r.g,r.b),o.setXYZ(46,r.r,r.g,r.b),o.setXYZ(47,r.r,r.g,r.b),o.setXYZ(48,r.r,r.g,r.b),o.setXYZ(49,r.r,r.g,r.b),o.needsUpdate=!0,this}update(){let t=this.geometry,e=this.pointMap,n=1,i=1,r,a;if(qe.projectionMatrixInverse.copy(this.camera.projectionMatrixInverse),this.camera.reversedDepth===!0)r=1,a=0;else if(this.camera.coordinateSystem===Bn)r=-1,a=1;else if(this.camera.coordinateSystem===ms)r=0,a=1;else throw new Error("THREE.CameraHelper.update(): Invalid coordinate system: "+this.camera.coordinateSystem);Je("c",e,t,qe,0,0,r),Je("t",e,t,qe,0,0,a),Je("n1",e,t,qe,-n,-i,r),Je("n2",e,t,qe,n,-i,r),Je("n3",e,t,qe,-n,i,r),Je("n4",e,t,qe,n,i,r),Je("f1",e,t,qe,-n,-i,a),Je("f2",e,t,qe,n,-i,a),Je("f3",e,t,qe,-n,i,a),Je("f4",e,t,qe,n,i,a),Je("u1",e,t,qe,n*.7,i*1.1,r),Je("u2",e,t,qe,-n*.7,i*1.1,r),Je("u3",e,t,qe,0,i*2,r),Je("cf1",e,t,qe,-n,0,a),Je("cf2",e,t,qe,n,0,a),Je("cf3",e,t,qe,0,-i,a),Je("cf4",e,t,qe,0,i,a),Je("cn1",e,t,qe,-n,0,r),Je("cn2",e,t,qe,n,0,r),Je("cn3",e,t,qe,0,-i,r),Je("cn4",e,t,qe,0,i,r),t.getAttribute("position").needsUpdate=!0}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}};function Je(s,t,e,n,i,r,a){ph.set(i,r,a).unproject(n);let o=t[s];if(o!==void 0){let c=e.getAttribute("position");for(let l=0,h=o.length;l<h;l++)c.setXYZ(o[l],ph.x,ph.y,ph.z)}}var mh=new on,gu=class extends qn{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=new Float32Array(24),r=new ae;r.setIndex(new se(n,1)),r.setAttribute("position",new se(i,3)),super(r,new dn({color:e,toneMapped:!1})),this.object=t,this.type="BoxHelper",this.matrixAutoUpdate=!1,this.update()}update(){if(this.object!==void 0&&mh.setFromObject(this.object),mh.isEmpty())return;let t=mh.min,e=mh.max,n=this.geometry.attributes.position,i=n.array;i[0]=e.x,i[1]=e.y,i[2]=e.z,i[3]=t.x,i[4]=e.y,i[5]=e.z,i[6]=t.x,i[7]=t.y,i[8]=e.z,i[9]=e.x,i[10]=t.y,i[11]=e.z,i[12]=e.x,i[13]=e.y,i[14]=t.z,i[15]=t.x,i[16]=e.y,i[17]=t.z,i[18]=t.x,i[19]=t.y,i[20]=t.z,i[21]=e.x,i[22]=t.y,i[23]=t.z,n.needsUpdate=!0,this.geometry.computeBoundingSphere()}setFromObject(t){return this.object=t,this.update(),this}copy(t,e){return super.copy(t,e),this.object=t.object,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},vu=class extends qn{constructor(t,e=16776960){let n=new Uint16Array([0,1,1,2,2,3,3,0,4,5,5,6,6,7,7,4,0,4,1,5,2,6,3,7]),i=[1,1,1,-1,1,1,-1,-1,1,1,-1,1,1,1,-1,-1,1,-1,-1,-1,-1,1,-1,-1],r=new ae;r.setIndex(new se(n,1)),r.setAttribute("position",new Gt(i,3)),super(r,new dn({color:e,toneMapped:!1})),this.box=t,this.type="Box3Helper",this.geometry.computeBoundingSphere()}updateMatrixWorld(t){let e=this.box;e.isEmpty()||(e.getCenter(this.position),e.getSize(this.scale),this.scale.multiplyScalar(.5),super.updateMatrixWorld(t))}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},xu=class extends gi{constructor(t,e=1,n=16776960){let i=n,r=[1,-1,0,-1,1,0,-1,-1,0,1,1,0,-1,1,0,-1,-1,0,1,-1,0,1,1,0],a=new ae;a.setAttribute("position",new Gt(r,3)),a.computeBoundingSphere(),super(a,new dn({color:i,toneMapped:!1})),this.type="PlaneHelper",this.plane=t,this.size=e;let o=[1,1,0,-1,1,0,-1,-1,0,1,1,0,-1,-1,0,1,-1,0],c=new ae;c.setAttribute("position",new Gt(o,3)),c.computeBoundingSphere(),this.add(new ve(c,new Ci({color:i,opacity:.2,transparent:!0,depthWrite:!1,toneMapped:!1})))}updateMatrixWorld(t){this.position.set(0,0,0),this.scale.set(.5*this.size,.5*this.size,1),this.lookAt(this.plane.normal),this.translateZ(-this.plane.constant),super.updateMatrixWorld(t)}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose(),this.children[0].geometry.dispose(),this.children[0].material.dispose()}},Im=new R,gh,Gf,_u=class extends De{constructor(t=new R(0,0,1),e=new R(0,0,0),n=1,i=16776960,r=n*.2,a=r*.2){super(),this.type="ArrowHelper",gh===void 0&&(gh=new ae,gh.setAttribute("position",new Gt([0,0,0,0,1,0],3)),Gf=new sa(.5,1,5,1),Gf.translate(0,-.5,0)),this.position.copy(e),this.line=new gi(gh,new dn({color:i,toneMapped:!1})),this.line.matrixAutoUpdate=!1,this.add(this.line),this.cone=new ve(Gf,new Ci({color:i,toneMapped:!1})),this.cone.matrixAutoUpdate=!1,this.add(this.cone),this.setDirection(t),this.setLength(n,r,a)}setDirection(t){if(t.y>.99999)this.quaternion.set(0,0,0,1);else if(t.y<-.99999)this.quaternion.set(1,0,0,0);else{Im.set(t.z,0,-t.x).normalize();let e=Math.acos(t.y);this.quaternion.setFromAxisAngle(Im,e)}}setLength(t,e=t*.2,n=e*.2){this.line.scale.set(1,Math.max(1e-4,t-e),1),this.line.updateMatrix(),this.cone.scale.set(n,e,n),this.cone.position.y=t,this.cone.updateMatrix()}setColor(t){this.line.material.color.set(t),this.cone.material.color.set(t)}copy(t){return super.copy(t,!1),this.line.copy(t.line),this.cone.copy(t.cone),this}dispose(){super.dispose(),this.line.geometry.dispose(),this.line.material.dispose(),this.cone.geometry.dispose(),this.cone.material.dispose()}},yu=class extends qn{constructor(t=1){let e=[0,0,0,t,0,0,0,0,0,0,t,0,0,0,0,0,0,t],n=[1,0,0,1,.6,0,0,1,0,.6,1,0,0,0,1,0,.6,1],i=new ae;i.setAttribute("position",new Gt(e,3)),i.setAttribute("color",new Gt(n,3));let r=new dn({vertexColors:!0,toneMapped:!1});super(i,r),this.type="AxesHelper"}setColors(t,e,n){let i=new Bt,r=this.geometry.attributes.color.array;return i.set(t),i.toArray(r,0),i.toArray(r,3),i.set(e),i.toArray(r,6),i.toArray(r,9),i.set(n),i.toArray(r,12),i.toArray(r,15),this.geometry.attributes.color.needsUpdate=!0,this}dispose(){super.dispose(),this.geometry.dispose(),this.material.dispose()}},Au=class{constructor(){this.type="ShapePath",this.color=new Bt,this.subPaths=[],this.currentPath=null,this.userData={}}moveTo(t,e){return this.currentPath=new Ss,this.subPaths.push(this.currentPath),this.currentPath.moveTo(t,e),this}lineTo(t,e){return this.currentPath.lineTo(t,e),this}quadraticCurveTo(t,e,n,i){return this.currentPath.quadraticCurveTo(t,e,n,i),this}bezierCurveTo(t,e,n,i,r,a){return this.currentPath.bezierCurveTo(t,e,n,i,r,a),this}splineThru(t){return this.currentPath.splineThru(t),this}toShapes(){function t(c,l){let h=!1,f=l.length;for(let u=0,d=f-1;u<f;d=u++){let p=l[u],v=l[d];p.y>c.y!=v.y>c.y&&c.x<(v.x-p.x)*(c.y-p.y)/(v.y-p.y)+p.x&&(h=!h)}return h}function e(c,l){let h=l.getCenter(new ct);if(t(h,c))return h;let f=h.y,u=[],d=c.length;for(let p=0;p<d;p++){let v=c[p],m=c[(p+1)%d];if(v.y>f!=m.y>f){let g=v.x+(f-v.y)*(m.x-v.x)/(m.y-v.y);u.push(g)}}return u.length>1&&(u.sort((p,v)=>p-v),h.x=(u[0]+u[1])/2),h}let n=this.userData.style&&this.userData.style.fillRule||"nonzero";n!=="nonzero"&&n!=="evenodd"&&(It('Fill-rule "'+n+'" is not supported, falling back to "nonzero".'),n="nonzero");let i=n==="nonzero"?(c=>c!==0):(c=>(c&1)!==0),r=[];for(let c of this.subPaths){let l=c.getPoints();if(l.length<3)continue;let h=ti.area(l);if(h===0)continue;let f=new bl;for(let u=0;u<l.length;u++)f.expandByPoint(l[u]);r.push({subPath:c,points:l,boundingBox:f,interiorPoint:e(l,f),absArea:Math.abs(h),winding:h<0?-1:1,container:null,exclude:!1,role:null})}r.sort((c,l)=>l.absArea-c.absArea);for(let c=0;c<r.length;c++){let l=r[c],h=0;for(let f=c-1;f>=0;f--){let u=r[f];if(u.boundingBox.containsBox(l.boundingBox)&&t(l.interiorPoint,u.points)){l.container=u.exclude?u.container:u,h=u.winding,l.winding+=h;break}}i(l.winding)===i(h)&&(l.exclude=!0)}for(let c of r)c.exclude||(c.role=c.container===null||c.container.role==="hole"?"outer":"hole");let a=[],o=new Map;for(let c of r){if(c.exclude||c.role!=="outer")continue;let l=new bs;l.curves=c.subPath.curves,a.push(l),o.set(c,l)}for(let c of r){if(c.exclude||c.role!=="hole")continue;let l=o.get(c.container);if(!l)continue;let h=new Ss;h.curves=c.subPath.curves,l.holes.push(h)}return a}},Mu=class extends zn{constructor(t,e=null){super(),this.object=t,this.domElement=e,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(t){this.domElement!==null&&this.disconnect(),this.domElement=t}disconnect(){}dispose(){}update(){}},Wi=Wx();function Wx(){let s=new ArrayBuffer(4),t=new Float32Array(s),e=new Uint32Array(s),n=new Uint32Array(512),i=new Uint32Array(512);for(let c=0;c<256;++c){let l=c-127;l<-27?(n[c]=0,n[c|256]=32768,i[c]=24,i[c|256]=24):l<-14?(n[c]=1024>>-l-14,n[c|256]=1024>>-l-14|32768,i[c]=-l-1,i[c|256]=-l-1):l<=15?(n[c]=l+15<<10,n[c|256]=l+15<<10|32768,i[c]=13,i[c|256]=13):l<128?(n[c]=31744,n[c|256]=64512,i[c]=24,i[c|256]=24):(n[c]=31744,n[c|256]=64512,i[c]=13,i[c|256]=13)}let r=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let c=1;c<1024;++c){let l=c<<13,h=0;for(;(l&8388608)===0;)l<<=1,h-=8388608;l&=-8388609,h+=947912704,r[c]=l|h}for(let c=1024;c<2048;++c)r[c]=939524096+(c-1024<<13);for(let c=1;c<31;++c)a[c]=c<<23;a[31]=1199570944,a[32]=2147483648;for(let c=33;c<63;++c)a[c]=2147483648+(c-32<<23);a[63]=3347054592;for(let c=1;c<64;++c)c!==32&&(o[c]=1024);return{floatView:t,uint32View:e,baseTable:n,shiftTable:i,mantissaTable:r,exponentTable:a,offsetTable:o}}function qx(s){Math.abs(s)>65504&&It("DataUtils.toHalfFloat(): Value out of range."),s=oe(s,-65504,65504),Wi.floatView[0]=s;let t=Wi.uint32View[0],e=t>>23&511;return Wi.baseTable[e]+((t&8388607)>>Wi.shiftTable[e])}function Xx(s){let t=s>>10;return Wi.uint32View[0]=Wi.mantissaTable[Wi.offsetTable[t]+(s&1023)]+Wi.exponentTable[t],Wi.floatView[0]}var ts=class{static toHalfFloat(t){return qx(t)}static fromHalfFloat(t){return Xx(t)}};function $x(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2):(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0),s}function Yx(s,t){let e=s.image&&s.image.width?s.image.width/s.image.height:1;return e>t?(s.repeat.x=t/e,s.repeat.y=1,s.offset.x=(1-s.repeat.x)/2,s.offset.y=0):(s.repeat.x=1,s.repeat.y=e/t,s.offset.x=0,s.offset.y=(1-s.repeat.y)/2),s}function Zx(s){return s.repeat.x=1,s.repeat.y=1,s.offset.x=0,s.offset.y=0,s}function qu(s,t,e,n){let i=Jx(n);switch(e){case ku:return s*t;case Nl:return s*t/i.components*i.byteLength;case Ra:return s*t/i.components*i.byteLength;case es:return s*t*2/i.components*i.byteLength;case Dl:return s*t*2/i.components*i.byteLength;case Vu:return s*t*3/i.components*i.byteLength;case je:return s*t*4/i.components*i.byteLength;case Fl:return s*t*4/i.components*i.byteLength;case Pa:case Ia:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case La:case Na:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Ol:case zl:return Math.max(s,16)*Math.max(t,8)/4;case Ul:case Bl:return Math.max(s,8)*Math.max(t,8)/2;case kl:case Vl:case Hl:case jl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*8;case Gl:case Da:case Wl:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case ql:return Math.floor((s+3)/4)*Math.floor((t+3)/4)*16;case Xl:return Math.floor((s+4)/5)*Math.floor((t+3)/4)*16;case $l:return Math.floor((s+4)/5)*Math.floor((t+4)/5)*16;case Yl:return Math.floor((s+5)/6)*Math.floor((t+4)/5)*16;case Zl:return Math.floor((s+5)/6)*Math.floor((t+5)/6)*16;case Jl:return Math.floor((s+7)/8)*Math.floor((t+4)/5)*16;case Kl:return Math.floor((s+7)/8)*Math.floor((t+5)/6)*16;case Ql:return Math.floor((s+7)/8)*Math.floor((t+7)/8)*16;case tc:return Math.floor((s+9)/10)*Math.floor((t+4)/5)*16;case ec:return Math.floor((s+9)/10)*Math.floor((t+5)/6)*16;case nc:return Math.floor((s+9)/10)*Math.floor((t+7)/8)*16;case ic:return Math.floor((s+9)/10)*Math.floor((t+9)/10)*16;case sc:return Math.floor((s+11)/12)*Math.floor((t+9)/10)*16;case rc:return Math.floor((s+11)/12)*Math.floor((t+11)/12)*16;case ac:case oc:case lc:return Math.ceil(s/4)*Math.ceil(t/4)*16;case cc:case hc:return Math.ceil(s/4)*Math.ceil(t/4)*8;case Fa:case uc:return Math.ceil(s/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Jx(s){switch(s){case vn:case Uu:return{byteLength:1,components:1};case dr:case Ou:case sn:return{byteLength:2,components:1};case Il:case Ll:return{byteLength:2,components:4};case Un:case Pl:case ln:return{byteLength:4,components:1};case Bu:case zu:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}var Su=class{static contain(t,e){return $x(t,e)}static cover(t,e){return Yx(t,e)}static fill(t){return Zx(t)}static getByteLength(t,e,n,i){return qu(t,e,n,i)}};typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"188"}}));typeof window<"u"&&(window.__THREE__?It("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="188");function hg(){let s=null,t=!1,e=null,n=null;function i(r,a){n=s.requestAnimationFrame(i),e(r,a)}return{start:function(){t!==!0&&e!==null&&s!==null&&(n=s.requestAnimationFrame(i),t=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){s=r}}}function Kx(s){let t=new WeakMap;function e(c,l){let h=c.array,f=c.usage,u=h.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,h,f),c.onUploadCallback();let p;if(h instanceof Float32Array)p=s.FLOAT;else if(typeof Float16Array<"u"&&h instanceof Float16Array)p=s.HALF_FLOAT;else if(h instanceof Uint16Array)p=s.UNSIGNED_SHORT;else if(h instanceof Int16Array)p=s.SHORT;else if(h instanceof Uint32Array)p=s.UNSIGNED_INT;else if(h instanceof Int32Array)p=s.INT;else if(h instanceof Int8Array)p=s.BYTE;else if(h instanceof Uint8Array)p=s.UNSIGNED_BYTE;else if(h instanceof Uint8ClampedArray)p=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+h);return{buffer:d,type:p,bytesPerElement:h.BYTES_PER_ELEMENT,version:c.version,size:u}}function n(c,l,h){let f=l.array,u=l.updateRanges;if(s.bindBuffer(h,c),u.length===0)s.bufferSubData(h,0,f);else{u.sort(i);let d=0;for(let p=1;p<u.length;p++){let v=u[d],m=u[p];m.start<=v.start+v.count+1?v.count=Math.max(v.count,m.start+m.count-v.start):(++d,u[d]=m)}u.length=d+1;for(let p=0,v=u.length;p<v;p++){let m=u[p];s.bufferSubData(h,m.start*f.BYTES_PER_ELEMENT,f,m.start,m.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(c,l){return c.start-l.start}function r(c){return c.isInterleavedBufferAttribute&&(c=c.data),t.get(c)}function a(c){c.isInterleavedBufferAttribute&&(c=c.data);let l=t.get(c);l&&(s.deleteBuffer(l.buffer),t.delete(c))}function o(c,l){if(c.isInterleavedBufferAttribute&&(c=c.data),c.isGLBufferAttribute){let f=t.get(c);(!f||f.version<c.version)&&t.set(c,{buffer:c.buffer,type:c.type,bytesPerElement:c.elementSize,version:c.version});return}let h=t.get(c);if(h===void 0)t.set(c,e(c,l));else if(h.version<c.version){if(h.size!==c.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(h.buffer,c,l),h.version=c.version}}return{get:r,remove:a,update:o}}var Qx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,t_=`#ifdef USE_ALPHAHASH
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
#endif`,e_=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,n_=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,i_=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,s_=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,r_=`#ifdef USE_AOMAP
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
#endif`,a_=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,o_=`#ifdef USE_BATCHING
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
#endif`,l_=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,c_=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,h_=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,u_=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,f_=`#ifdef USE_IRIDESCENCE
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
#endif`,d_=`#ifdef USE_BUMPMAP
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
#endif`,p_=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,m_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,g_=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,v_=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,x_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,__=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,y_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,A_=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,M_=`#define PI 3.141592653589793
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
} // validated`,S_=`vec3 transformedNormal = objectNormal;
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
#endif`,b_=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,w_=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,T_=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,E_=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,C_="gl_FragColor = linearToOutputTexel( gl_FragColor );",R_=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,P_=`#ifdef USE_ENVMAP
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
#endif`,I_=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,L_=`#ifdef USE_ENVMAP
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
#endif`,N_=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,D_=`#ifdef USE_ENVMAP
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
#endif`,F_=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,U_=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,O_=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,B_=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,z_=`#ifdef USE_GRADIENTMAP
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
}`,k_=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,V_=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,G_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,H_=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,j_=`#ifdef USE_ANISOTROPY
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
#endif`,W_=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,q_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,X_=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,$_=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Y_=`PhysicalMaterial material;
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
#endif`,Z_=`uniform sampler2D dfgLUT;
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
}`,J_=`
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
#endif`,K_=`#if defined( RE_IndirectDiffuse )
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
#endif`,Q_=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ty=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,ey=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,ny=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,iy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,sy=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ry=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,ay=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,oy=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,ly=`#if defined( USE_POINTS_UV )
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
#endif`,cy=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,hy=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,uy=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,fy=`#if defined( USE_MORPHCOLORS )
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
#endif`,dy=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,py=`#ifdef USE_MORPHTARGETS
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
#endif`,my=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,gy=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,vy=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,xy=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,_y=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,yy=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Ay=`#ifdef USE_NORMALMAP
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
#endif`,My=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Sy=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,by=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,wy=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Ty=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Ey=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Cy=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ry=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Py=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Iy=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ly=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Ny=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Dy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Fy=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,Uy=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Oy=`float getShadowMask() {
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
}`,By=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,zy=`#ifdef USE_SKINNING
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
#endif`,ky=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Vy=`#ifdef USE_SKINNING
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
#endif`,Gy=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Hy=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,jy=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Wy=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,qy=`#ifdef USE_TRANSMISSION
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
#endif`,Xy=`#ifdef USE_TRANSMISSION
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
#endif`,$y=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Yy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Zy=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,Jy=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Ky=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Qy=`uniform sampler2D t2D;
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
}`,tA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,eA=`uniform float backgroundBlurriness;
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
}`,nA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,iA=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,sA=`#include <common>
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
}`,rA=`#if DEPTH_PACKING == 3200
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
}`,aA=`#define DISTANCE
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
}`,oA=`#define DISTANCE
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
}`,lA=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,cA=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,hA=`uniform float scale;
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
}`,uA=`uniform vec3 diffuse;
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
}`,fA=`#include <common>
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
}`,dA=`uniform vec3 diffuse;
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
}`,pA=`#define LAMBERT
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
}`,mA=`#define LAMBERT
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
}`,gA=`#define MATCAP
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
}`,vA=`#define MATCAP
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
}`,xA=`#define NORMAL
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
}`,_A=`#define NORMAL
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
}`,yA=`#define PHONG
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
}`,AA=`#define PHONG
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
}`,MA=`#define STANDARD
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
}`,SA=`#define STANDARD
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
}`,bA=`#define TOON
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
}`,wA=`#define TOON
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
}`,TA=`uniform float size;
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
}`,EA=`uniform vec3 diffuse;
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
}`,CA=`#include <common>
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
}`,RA=`uniform vec3 color;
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
}`,PA=`uniform float rotation;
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
}`,IA=`uniform vec3 diffuse;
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
}`,ge={alphahash_fragment:Qx,alphahash_pars_fragment:t_,alphamap_fragment:e_,alphamap_pars_fragment:n_,alphatest_fragment:i_,alphatest_pars_fragment:s_,aomap_fragment:r_,aomap_pars_fragment:a_,batching_pars_vertex:o_,batching_vertex:l_,begin_vertex:c_,beginnormal_vertex:h_,bsdfs:u_,iridescence_fragment:f_,bumpmap_pars_fragment:d_,clipping_planes_fragment:p_,clipping_planes_pars_fragment:m_,clipping_planes_pars_vertex:g_,clipping_planes_vertex:v_,color_fragment:x_,color_pars_fragment:__,color_pars_vertex:y_,color_vertex:A_,common:M_,defaultnormal_vertex:S_,displacementmap_pars_vertex:b_,displacementmap_vertex:w_,emissivemap_fragment:T_,emissivemap_pars_fragment:E_,colorspace_fragment:C_,colorspace_pars_fragment:R_,envmap_fragment:P_,envmap_common_pars_fragment:I_,envmap_pars_fragment:L_,envmap_pars_vertex:N_,envmap_physical_pars_fragment:j_,envmap_vertex:D_,fog_vertex:F_,fog_pars_vertex:U_,fog_fragment:O_,fog_pars_fragment:B_,gradientmap_pars_fragment:z_,lightmap_pars_fragment:k_,lights_lambert_fragment:V_,lights_lambert_pars_fragment:G_,lights_pars_begin:H_,lights_toon_fragment:W_,lights_toon_pars_fragment:q_,lights_phong_fragment:X_,lights_phong_pars_fragment:$_,lights_physical_fragment:Y_,lights_physical_pars_fragment:Z_,lights_fragment_begin:J_,lights_fragment_maps:K_,lights_fragment_end:Q_,lightprobes_pars_fragment:ty,logdepthbuf_fragment:ey,logdepthbuf_pars_fragment:ny,logdepthbuf_pars_vertex:iy,logdepthbuf_vertex:sy,map_fragment:ry,map_pars_fragment:ay,map_particle_fragment:oy,map_particle_pars_fragment:ly,metalnessmap_fragment:cy,metalnessmap_pars_fragment:hy,morphinstance_vertex:uy,morphcolor_vertex:fy,morphnormal_vertex:dy,morphtarget_pars_vertex:py,morphtarget_vertex:my,normal_fragment_begin:gy,normal_fragment_maps:vy,normal_pars_fragment:xy,normal_pars_vertex:_y,normal_vertex:yy,normalmap_pars_fragment:Ay,clearcoat_normal_fragment_begin:My,clearcoat_normal_fragment_maps:Sy,clearcoat_pars_fragment:by,iridescence_pars_fragment:wy,opaque_fragment:Ty,packing:Ey,premultiplied_alpha_fragment:Cy,project_vertex:Ry,dithering_fragment:Py,dithering_pars_fragment:Iy,roughnessmap_fragment:Ly,roughnessmap_pars_fragment:Ny,shadowmap_pars_fragment:Dy,shadowmap_pars_vertex:Fy,shadowmap_vertex:Uy,shadowmask_pars_fragment:Oy,skinbase_vertex:By,skinning_pars_vertex:zy,skinning_vertex:ky,skinnormal_vertex:Vy,specularmap_fragment:Gy,specularmap_pars_fragment:Hy,tonemapping_fragment:jy,tonemapping_pars_fragment:Wy,transmission_fragment:qy,transmission_pars_fragment:Xy,uv_pars_fragment:$y,uv_pars_vertex:Yy,uv_vertex:Zy,worldpos_vertex:Jy,background_vert:Ky,background_frag:Qy,backgroundCube_vert:tA,backgroundCube_frag:eA,cube_vert:nA,cube_frag:iA,depth_vert:sA,depth_frag:rA,distance_vert:aA,distance_frag:oA,equirect_vert:lA,equirect_frag:cA,linedashed_vert:hA,linedashed_frag:uA,meshbasic_vert:fA,meshbasic_frag:dA,meshlambert_vert:pA,meshlambert_frag:mA,meshmatcap_vert:gA,meshmatcap_frag:vA,meshnormal_vert:xA,meshnormal_frag:_A,meshphong_vert:yA,meshphong_frag:AA,meshphysical_vert:MA,meshphysical_frag:SA,meshtoon_vert:bA,meshtoon_frag:wA,points_vert:TA,points_frag:EA,shadow_vert:CA,shadow_frag:RA,sprite_vert:PA,sprite_frag:IA},Is=class extends Ye{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},i=[n,n,n,n,n,n];this.texture=new As(i),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new Ms(5,5,5),r=new wn({name:"CubemapFromEquirect",uniforms:pr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Tn,blending:Cs});r.uniforms.tEquirect.value=e;let a=new ve(i,r),o=e.minFilter;return e.minFilter===Yn&&(e.minFilter=Ae),new lr(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,i=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,i);t.setRenderTarget(r)}},Yu=class{constructor(t,e){this._renderer=t,this._name=e,this._cubeCamera=new lr(1,10,null),this._boxMesh=new ve(new Ms(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(t,e){let n;return t.mapping===ii||t.mapping===Di?(this._cubemapMaterial===null&&(this._cubemapMaterial=j0(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=H0(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=t,this.render(e,0,n),e}render(t,e,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,i),t.viewport.set(0,0,t.width,t.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=j0(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=H0(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function Zu(s,t,e){return new Is(s,{minFilter:Yn,generateMipmaps:t,type:sn,colorSpace:ps,depthBuffer:e})}function Ba(s,t,e){return new wn({name:s,uniforms:t,vertexShader:ge.cube_vert,fragmentShader:e,side:Tn,blending:Cs,depthTest:!1,depthWrite:!1})}function H0(s){return Ba(s+"EquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function j0(s){return Ba(s+"CubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var LA=256,W0=256,NA=512,Wd=class{constructor(t){this._cubeMapGenerator=new Yu(t,"BackgroundBlur"),this._sourceTarget=null,this._blurMaterial=null}fromTexture(t,e,n=null){let i=e*9-1,r=(i<0?Math.max(i+1,0):Math.pow(2,i))/64,a=Math.min(Math.max(pc(6/r),16),LA),o=Math.min(2*a,W0),c=2/o,l=2/a,h=Math.max(Math.sqrt(Math.max(r*r-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=Zu(a,!1,!1),n.texture.minFilter=Ae);let f=this._getSourceTarget(t);this._blurMaterial===null&&(this._blurMaterial=DA());let u=this._blurMaterial.uniforms;return u.envMap.value=f.texture,u.falloff.value=-.5/(h*h),u.level.value=Math.log2(f.width/o),u.sourceSize.value=o,u.radius.value=a>16?Math.ceil(4*h/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(t){let e=t.image,i=t.mapping===ii||t.mapping===Di?e[0].width||e[0].image.width:e.width/8,r=Math.min(Math.max(pc(i),W0),NA);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=Zu(r,!0,!1)),this._cubeMapGenerator.fromTexture(t,this._sourceTarget),this._sourceTarget}};function DA(){return Ba("BackgroundBlur",{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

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
	`)}var Dt={common:{diffuse:{value:new Bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new he}},envmap:{envMap:{value:null},envMapRotation:{value:new he},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new he}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new he}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new he},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new he},normalScale:{value:new ct(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new he},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new he}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new he}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new he}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Bt(16777215)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new Bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0},uvTransform:{value:new he}},sprite:{diffuse:{value:new Bt(16777215)},opacity:{value:1},center:{value:new ct(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new he},alphaMap:{value:null},alphaMapTransform:{value:new he},alphaTest:{value:0}}},_i={basic:{uniforms:En([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.fog]),vertexShader:ge.meshbasic_vert,fragmentShader:ge.meshbasic_frag},lambert:{uniforms:En([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new Bt(0)},envMapIntensity:{value:1}}]),vertexShader:ge.meshlambert_vert,fragmentShader:ge.meshlambert_frag},phong:{uniforms:En([Dt.common,Dt.specularmap,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,Dt.lights,{emissive:{value:new Bt(0)},specular:{value:new Bt(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ge.meshphong_vert,fragmentShader:ge.meshphong_frag},standard:{uniforms:En([Dt.common,Dt.envmap,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.roughnessmap,Dt.metalnessmap,Dt.fog,Dt.lights,{emissive:{value:new Bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag},toon:{uniforms:En([Dt.common,Dt.aomap,Dt.lightmap,Dt.emissivemap,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.gradientmap,Dt.fog,Dt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:ge.meshtoon_vert,fragmentShader:ge.meshtoon_frag},matcap:{uniforms:En([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,Dt.fog,{matcap:{value:null}}]),vertexShader:ge.meshmatcap_vert,fragmentShader:ge.meshmatcap_frag},points:{uniforms:En([Dt.points,Dt.fog]),vertexShader:ge.points_vert,fragmentShader:ge.points_frag},dashed:{uniforms:En([Dt.common,Dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ge.linedashed_vert,fragmentShader:ge.linedashed_frag},depth:{uniforms:En([Dt.common,Dt.displacementmap]),vertexShader:ge.depth_vert,fragmentShader:ge.depth_frag},normal:{uniforms:En([Dt.common,Dt.bumpmap,Dt.normalmap,Dt.displacementmap,{opacity:{value:1}}]),vertexShader:ge.meshnormal_vert,fragmentShader:ge.meshnormal_frag},sprite:{uniforms:En([Dt.sprite,Dt.fog]),vertexShader:ge.sprite_vert,fragmentShader:ge.sprite_frag},background:{uniforms:{uvTransform:{value:new he},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ge.background_vert,fragmentShader:ge.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new he}},vertexShader:ge.backgroundCube_vert,fragmentShader:ge.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ge.cube_vert,fragmentShader:ge.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ge.equirect_vert,fragmentShader:ge.equirect_frag},distance:{uniforms:En([Dt.common,Dt.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ge.distance_vert,fragmentShader:ge.distance_frag},shadow:{uniforms:En([Dt.lights,Dt.fog,{color:{value:new Bt(0)},opacity:{value:1}}]),vertexShader:ge.shadow_vert,fragmentShader:ge.shadow_frag}};_i.physical={uniforms:En([_i.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new he},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new he},clearcoatNormalScale:{value:new ct(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new he},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new he},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new he},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new he},sheen:{value:0},sheenColor:{value:new Bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new he},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new he},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new he},transmissionSamplerSize:{value:new ct},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new he},attenuationDistance:{value:0},attenuationColor:{value:new Bt(0)},specularColor:{value:new Bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new he},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new he},anisotropyVector:{value:new ct},anisotropyMap:{value:null},anisotropyMapTransform:{value:new he}}]),vertexShader:ge.meshphysical_vert,fragmentShader:ge.meshphysical_frag};var Xu={r:0,b:0,g:0},FA=new Yt,ug=new he;ug.set(-1,0,0,0,1,0,0,0,1);function UA(s,t,e,n,i,r){let a=new Bt(0),o=i===!0?0:1,c,l,h=null,f=0,u=null,d=new WeakMap,p=null;function v(T){let M=T.isScene===!0?T.background:null;if(M&&M.isTexture){let x=M.mapping;(x===ii||x===Di||x===ur||x===fr)&&T.backgroundBlurriness>0&&M.isPMREMTexture===!1?M=m(T):M=t.get(M)}return M}function m(T){let M=T.background,x=d.get(T);x===void 0&&(x={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){x.texture.removeEventListener("dispose",x.onTextureDispose),x.texture=null,x.renderTarget.dispose(),x.renderTarget=null}},d.set(T,x));let S=T.backgroundBlurriness;if(x.texture!==M||x.version!==M.pmremVersion||x.blurriness!==S){let P=M.image;if(!(P&&(M.isCubeTexture===!0?P.length===6&&P.includes(void 0)===!1:P.height>0)))return null;p===null&&(p=new Wd(s)),x.renderTarget=p.fromTexture(M,S,x.renderTarget),x.texture!==M&&(x.texture!==null&&x.texture.removeEventListener("dispose",x.onTextureDispose),M.addEventListener("dispose",x.onTextureDispose),x.texture=M),x.version=M.pmremVersion,x.blurriness=S}return x.renderTarget.texture}function g(T){let M=!1,x=v(T);x===null?A(a,o):x&&x.isColor&&(A(x,1),M=!0);let S=s.xr.getEnvironmentBlendMode();S==="additive"?e.buffers.color.setClear(0,0,0,1,r):S==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function y(T,M){let x=v(M);x&&x.isCubeTexture?(l===void 0&&(l=new ve(new Ms(1,1,1),new wn({name:"BackgroundCubeMaterial",uniforms:pr(_i.backgroundCube.uniforms),vertexShader:_i.backgroundCube.vertexShader,fragmentShader:_i.backgroundCube.fragmentShader,side:Tn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(S,P,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=x,l.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(FA.makeRotationFromEuler(M.backgroundRotation)).transpose(),x.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(ug),l.material.toneMapped=ye.getTransfer(x.colorSpace)!==Ce,(h!==x||f!==x.version||u!==s.toneMapping)&&(l.material.needsUpdate=!0,h=x,f=x.version,u=s.toneMapping),l.layers.enableAll(),T.unshift(l,l.geometry,l.material,0,0,null)):x&&x.isTexture&&(c===void 0&&(c=new ve(new Pi(2,2),new wn({name:"BackgroundMaterial",uniforms:pr(_i.background.uniforms),vertexShader:_i.background.vertexShader,fragmentShader:_i.background.fragmentShader,side:Xn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=x,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.toneMapped=ye.getTransfer(x.colorSpace)!==Ce,x.matrixAutoUpdate===!0&&x.updateMatrix(),c.material.uniforms.uvTransform.value.copy(x.matrix),(h!==x||f!==x.version||u!==s.toneMapping)&&(c.material.needsUpdate=!0,h=x,f=x.version,u=s.toneMapping),c.layers.enableAll(),T.unshift(c,c.geometry,c.material,0,0,null))}function A(T,M){T.getRGB(Xu,Bd(s)),e.buffers.color.setClear(Xu.r,Xu.g,Xu.b,M,r)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),d=new WeakMap,p!==null&&(p.dispose(),p=null)}return{getClearColor:function(){return a},setClearColor:function(T,M=1){a.set(T),o=M,A(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(T){o=T,A(a,o)},render:g,addToRenderList:y,dispose:_}}function OA(s,t){let e=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=u(null),r=i,a=!1;function o(N,k,D,V,H){let J=!1,F=f(N,V,D,k);r!==F&&(r=F,l(r.object)),J=d(N,V,D,H),J&&p(N,V,D,H),H!==null&&t.update(H,s.ELEMENT_ARRAY_BUFFER),(J||a)&&(a=!1,_(N,k,D,V),H!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,t.get(H).buffer))}function c(){return s.createVertexArray()}function l(N){return s.bindVertexArray(N)}function h(N){return s.deleteVertexArray(N)}function f(N,k,D,V){let H=V.wireframe===!0,J=n[k.id];J===void 0&&(J={},n[k.id]=J);let F=N.isInstancedMesh===!0?N.id:0,K=J[F];K===void 0&&(K={},J[F]=K);let j=K[D.id];j===void 0&&(j={},K[D.id]=j);let B=j[H];return B===void 0&&(B=u(c()),j[H]=B),B}function u(N){let k=[],D=[],V=[];for(let H=0;H<e;H++)k[H]=0,D[H]=0,V[H]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:D,attributeDivisors:V,object:N,attributes:{},index:null}}function d(N,k,D,V){let H=r.attributes,J=k.attributes,F=0,K=D.getAttributes();for(let j in K)if(K[j].location>=0){let q=H[j],W=J[j];if(W===void 0&&(j==="instanceMatrix"&&N.instanceMatrix&&(W=N.instanceMatrix),j==="instanceColor"&&N.instanceColor&&(W=N.instanceColor)),q===void 0||q.attribute!==W||W&&q.data!==W.data)return!0;F++}return r.attributesNum!==F||r.index!==V}function p(N,k,D,V){let H={},J=k.attributes,F=0,K=D.getAttributes();for(let j in K)if(K[j].location>=0){let q=J[j];q===void 0&&(j==="instanceMatrix"&&N.instanceMatrix&&(q=N.instanceMatrix),j==="instanceColor"&&N.instanceColor&&(q=N.instanceColor));let W={};W.attribute=q,q&&q.data&&(W.data=q.data),H[j]=W,F++}r.attributes=H,r.attributesNum=F,r.index=V}function v(){let N=r.newAttributes;for(let k=0,D=N.length;k<D;k++)N[k]=0}function m(N){g(N,0)}function g(N,k){let D=r.newAttributes,V=r.enabledAttributes,H=r.attributeDivisors;D[N]=1,V[N]===0&&(s.enableVertexAttribArray(N),V[N]=1),H[N]!==k&&(s.vertexAttribDivisor(N,k),H[N]=k)}function y(){let N=r.newAttributes,k=r.enabledAttributes;for(let D=0,V=k.length;D<V;D++)k[D]!==N[D]&&(s.disableVertexAttribArray(D),k[D]=0)}function A(N,k,D,V,H,J,F){F===!0?s.vertexAttribIPointer(N,k,D,H,J):s.vertexAttribPointer(N,k,D,V,H,J)}function _(N,k,D,V){v();let H=V.attributes,J=D.getAttributes(),F=k.defaultAttributeValues;for(let K in J){let j=J[K];if(j.location>=0){let B=H[K];if(B===void 0&&(K==="instanceMatrix"&&N.instanceMatrix&&(B=N.instanceMatrix),K==="instanceColor"&&N.instanceColor&&(B=N.instanceColor)),B!==void 0){let q=B.normalized,W=B.itemSize,rt=t.get(B);if(rt===void 0)continue;let O=rt.buffer,st=rt.type,ht=rt.bytesPerElement,Lt=st===s.INT||st===s.UNSIGNED_INT||B.gpuType===Pl;if(B.isInterleavedBufferAttribute){let mt=B.data,Nt=mt.isInterleavedBuffer===!0?mt.stride:mt.itemSize,ue=B.offset;if(mt.isInstancedInterleavedBuffer||mt.isInstancedBufferAttribute){for(let pt=0;pt<j.locationSize;pt++)g(j.location+pt,mt.meshPerAttribute);N.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=mt.meshPerAttribute*mt.count)}else for(let pt=0;pt<j.locationSize;pt++)m(j.location+pt);s.bindBuffer(s.ARRAY_BUFFER,O);for(let pt=0;pt<j.locationSize;pt++)A(j.location+pt,W/j.locationSize,st,q,Nt*ht,(ue+W/j.locationSize*pt)*ht,Lt)}else{if(B.isInstancedBufferAttribute){for(let mt=0;mt<j.locationSize;mt++)g(j.location+mt,B.meshPerAttribute);N.isInstancedMesh!==!0&&V._maxInstanceCount===void 0&&(V._maxInstanceCount=B.meshPerAttribute*B.count)}else for(let mt=0;mt<j.locationSize;mt++)m(j.location+mt);s.bindBuffer(s.ARRAY_BUFFER,O);for(let mt=0;mt<j.locationSize;mt++)A(j.location+mt,W/j.locationSize,st,q,W*ht,W/j.locationSize*mt*ht,Lt)}}else if(F!==void 0){let q=F[K];if(q!==void 0)switch(q.length){case 2:s.vertexAttrib2fv(j.location,q);break;case 3:s.vertexAttrib3fv(j.location,q);break;case 4:s.vertexAttrib4fv(j.location,q);break;default:s.vertexAttrib1fv(j.location,q)}}}}y()}function T(){P();for(let N in n){let k=n[N];for(let D in k){let V=k[D];for(let H in V){let J=V[H];for(let F in J)h(J[F].object),delete J[F];delete V[H]}}delete n[N]}}function M(N){if(n[N.id]===void 0)return;let k=n[N.id];for(let D in k){let V=k[D];for(let H in V){let J=V[H];for(let F in J)h(J[F].object),delete J[F];delete V[H]}}delete n[N.id]}function x(N){for(let k in n){let D=n[k];for(let V in D){let H=D[V];if(H[N.id]===void 0)continue;let J=H[N.id];for(let F in J)h(J[F].object),delete J[F];delete H[N.id]}}}function S(N){for(let k in n){let D=n[k],V=N.isInstancedMesh===!0?N.id:0,H=D[V];if(H!==void 0){for(let J in H){let F=H[J];for(let K in F)h(F[K].object),delete F[K];delete H[J]}delete D[V],Object.keys(D).length===0&&delete n[k]}}}function P(){E(),a=!0,r!==i&&(r=i,l(r.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:o,reset:P,resetDefaultState:E,dispose:T,releaseStatesOfGeometry:M,releaseStatesOfObject:S,releaseStatesOfProgram:x,initAttributes:v,enableAttribute:m,disableUnusedAttributes:y}}function BA(s,t,e){let n;function i(c){n=c}function r(c,l){s.drawArrays(n,c,l),e.update(l,n,1)}function a(c,l,h){h!==0&&(s.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function o(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let u=0;for(let d=0;d<h;d++)u+=l[d];e.update(u,n,1)}this.setMode=i,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function zA(s,t,e,n){let i;function r(){if(i!==void 0)return i;if(t.has("EXT_texture_filter_anisotropic")===!0){let x=t.get("EXT_texture_filter_anisotropic");i=s.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function a(x){return!(x!==je&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(x){let S=x===sn&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(x!==vn&&x!==ln&&!S&&n.convert(x)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function c(x){if(x==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(It("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let f=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&f===!1;e.reversedDepthBuffer===!0&&f===!1&&It("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&f===!0&&It("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),v=s.getParameter(s.MAX_TEXTURE_SIZE),m=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),g=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),A=s.getParameter(s.MAX_VARYING_VECTORS),_=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),T=s.getParameter(s.MAX_SAMPLES),M=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:v,maxCubemapSize:m,maxAttributes:g,maxVertexUniforms:y,maxVaryings:A,maxFragmentUniforms:_,maxSamples:T,samples:M}}function kA(s){let t=this,e=null,n=0,i=!1,r=!1,a=new Qn,o=new he,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,u){let d=f.length!==0||u||n!==0||i;return i=u,n=f.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,u){e=h(f,u,0)},this.setState=function(f,u,d){let p=f.clippingPlanes,v=f.clipIntersection,m=f.clipShadows,g=s.get(f);if(!i||p===null||p.length===0||r&&!m)r?h(null):l();else{let y=r?0:n,A=y*4,_=g.clippingState||null;c.value=_,_=h(p,u,A,d);for(let T=0;T!==A;++T)_[T]=e[T];g.clippingState=_,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=y}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,u,d,p){let v=f!==null?f.length:0,m=null;if(v!==0){if(m=c.value,p!==!0||m===null){let g=d+v*4,y=u.matrixWorldInverse;o.getNormalMatrix(y),(m===null||m.length<g)&&(m=new Float32Array(g));for(let A=0,_=d;A!==v;++A,_+=4)a.copy(f[A]).applyMatrix4(y,o),a.normal.toArray(m,_),m[_+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=v,t.numIntersection=0,m}}var q0=256,VA=3,GA=20,fg=256,dg=16,HA=3,jA=new R,WA=new Bt,mr=class s{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new Yu(t,"PMREM"),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,i=100,r={}){let{size:a=256,position:o=jA}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let f=c.autoClear,u=c.autoClearColor,d=c.autoClearDepth,p=c.autoClearStencil,v=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,v===null&&(t.background=c.getClearColor(WA));let m=new lr(n,i,h);return m.position.copy(o),m.update(c,t),c.autoClear=f,c.autoClearColor=u,c.autoClearDepth=d,c.autoClearStencil=p,t.background=v,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(q0,pc(t))}_fromTexture(t,e){t.mapping===ii||t.mapping===Di?this._setSize(t.image.length===0?q0:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._cubeMapGenerator.fromTexture(t,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=Zu(t,!1,!1),n=Math.log2(t)-VA;for(let i=0;i<=n;i++)e.texture.mipmaps.push({width:t>>i,height:t>>i});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Zu(e,!0,t)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=qA(),this._integrationMaterial=XA());let e=this._cubeSize,n=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/dg);for(let a=0;a<=n;a++){let o=s.lodToRoughness(a,n);if(a>n-HA)r.roughness.value=o,this._cubeMapGenerator.render(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(fg*Math.pow(o,4)))+.5:0;i.roughness.value=o,i.lodBias.value=c,this._cubeMapGenerator.render(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=$A());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._cubeMapGenerator.render(t,0,n),i.envMap.value=t.texture,this._cubeMapGenerator.render(r,0,n)}};function qA(){return Ba("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${fg}u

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
	`)}function XA(){return Ba("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:dg}},`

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
	`)}function $A(){return Ba("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${GA}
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
	`)}function YA(s){let t=new WeakMap,e=new WeakMap,n=null;function i(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===ur||d===fr)if(t.has(u)){let p=t.get(u).texture;return o(p,u.mapping)}else{let p=u.image;if(p&&p.height>0){let v=new Is(p.height);return v.fromEquirectangularTexture(s,u),t.set(u,v),u.addEventListener("dispose",l),o(v.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,p=d===ur||d===fr,v=d===ii||d===Di;if(p||v){let m=e.get(u),g=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==g)return n===null&&(n=new mr(s)),m=p?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),m.texture;if(m!==void 0)return m.texture;{let y=u.image;return p&&y&&y.height>0||v&&y&&c(y)?(n===null&&(n=new mr(s)),m=p?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function o(u,d){return d===ur?u.mapping=ii:d===fr&&(u.mapping=Di),u}function c(u){let d=0,p=6;for(let v=0;v<p;v++)u[v]!==void 0&&d++;return d===p}function l(u){let d=u.target;d.removeEventListener("dispose",l);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function f(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:f}}function ZA(s){let t={};function e(n){if(t[n]!==void 0)return t[n];let i=s.getExtension(n);return t[n]=i,i}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let i=e(n);return i===null&&mn("WebGLRenderer: "+n+" extension not supported."),i}}}function JA(s,t,e,n){let i={},r=new WeakMap,a=new FinalizationRegistry(p=>delete i[p]);function o(p){c(p.target)}function c(p){p.index!==null&&t.remove(p.index);for(let m in p.attributes)t.remove(p.attributes[m]);p.removeEventListener("dispose",o),delete i[p.id],a.unregister(p);let v=r.get(p);v&&(t.remove(v),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,e.memory.geometries--}function l(p,v){return i[v.id]!==void 0||(v.addEventListener("dispose",o),i[v.id]=new WeakRef(v),a.register(v,v.id,v),e.memory.geometries++),v}function h(p){let v=p.attributes;for(let m in v)t.update(v[m],s.ARRAY_BUFFER)}function f(p){let v=p.index,m=p.attributes.position,g=0;if(m===void 0)return;let y=v!==null?v.count:m.count-1,A=m.count>=65535?Jr:Zr,_=new A(Math.ceil(y/3)*6,1),T=_.array;if(v!==null){let x=v.array;g=v.version;for(let S=0,P=0;S<y;S+=3){let E=x[S+0],N=x[S+1],k=x[S+2];T[P++]=E,T[P++]=N,T[P++]=N,T[P++]=k,T[P++]=k,T[P++]=E}}else{g=m.version;for(let x=0,S=0;x<y;x+=3){let P=x+0,E=x+1,N=x+2;T[S++]=P,T[S++]=E,T[S++]=E,T[S++]=N,T[S++]=N,T[S++]=P}}_.version=g;let M=r.get(p);M&&t.remove(M),r.set(p,_)}function u(p){let v=r.get(p);if(v){let m=p.index;m!==null&&v.version<m.version&&f(p)}else f(p);return r.get(p)}function d(){for(let p in i){let v=i[p].deref();v!==void 0&&c(v)}}return{get:l,update:h,getWireframeAttribute:u,dispose:d}}function KA(s,t,e){let n;function i(f){n=f}let r,a;function o(f){r=f.type,a=f.bytesPerElement}function c(f,u){s.drawElements(n,u,r,f*a),e.update(u,n,1)}function l(f,u,d){d!==0&&(s.drawElementsInstanced(n,u,r,f*a,d),e.update(u,n,d))}function h(f,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,f,0,d);let v=0;for(let m=0;m<d;m++)v+=u[m];e.update(v,n,1)}this.setMode=i,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function QA(s){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case s.TRIANGLES:e.triangles+=o*(r/3);break;case s.LINES:e.lines+=o*(r/2);break;case s.LINE_STRIP:e.lines+=o*(r-1);break;case s.LINE_LOOP:e.lines+=o*r;break;case s.POINTS:e.points+=o*r;break;default:$t("WebGLInfo: Unknown draw mode:",a);break}}function i(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:i,update:n}}function t1(s,t,e){let n=new WeakMap,i=new re;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,f=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==f){let P=function(){x.dispose(),n.delete(o),o.removeEventListener("dispose",P)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,p=o.morphAttributes.normal!==void 0,v=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],g=o.morphAttributes.normal||[],y=o.morphAttributes.color||[],A=0;d===!0&&(A=1),p===!0&&(A=2),v===!0&&(A=3);let _=o.attributes.position.count*A,T=1;_>t.maxTextureSize&&(T=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let M=new Float32Array(_*T*4*f),x=new Js(M,_,T,f);x.type=ln,x.needsUpdate=!0;let S=A*4;for(let E=0;E<f;E++){let N=m[E],k=g[E],D=y[E],V=_*T*4*E;for(let H=0;H<N.count;H++){let J=H*S;d===!0&&(i.fromBufferAttribute(N,H),M[V+J+0]=i.x,M[V+J+1]=i.y,M[V+J+2]=i.z,M[V+J+3]=0),p===!0&&(i.fromBufferAttribute(k,H),M[V+J+4]=i.x,M[V+J+5]=i.y,M[V+J+6]=i.z,M[V+J+7]=0),v===!0&&(i.fromBufferAttribute(D,H),M[V+J+8]=i.x,M[V+J+9]=i.y,M[V+J+10]=i.z,M[V+J+11]=D.itemSize===4?i.w:1)}}u={count:f,texture:x,size:new ct(_,T)},n.set(o,u),o.addEventListener("dispose",P)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(s,"morphTexture",a.morphTexture,e);else{let d=0;for(let v=0;v<l.length;v++)d+=l[v];let p=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(s,"morphTargetBaseInfluence",p),c.getUniforms().setValue(s,"morphTargetInfluences",l)}c.getUniforms().setValue(s,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(s,"morphTargetsTextureSize",u.size)}return{update:r}}function e1(s,t,e,n,i){let r=new WeakMap;function a(l){let h=i.render.frame,f=l.geometry,u=t.get(l,f);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,s.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,s.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var n1={[Cu]:"LINEAR_TONE_MAPPING",[Ru]:"REINHARD_TONE_MAPPING",[Pu]:"CINEON_TONE_MAPPING",[Iu]:"ACES_FILMIC_TONE_MAPPING",[Nu]:"AGX_TONE_MAPPING",[Du]:"NEUTRAL_TONE_MAPPING",[Lu]:"CUSTOM_TONE_MAPPING"};function i1(s,t,e,n,i,r){let a=new Ye(t,e,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new ae;h.setAttribute("position",new Gt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Gt([0,2,0,0,2,0],2));let f=new fa({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),u=new ve(h,f),d=new Qi(-1,1,1,-1,0,1),p=null,v=null,m=!1,g,y=null,A=[],_=!1,T=performance.now();this.setSize=function(M,x){a.setSize(M,x),o!==null&&o.setSize(M,x),c!==null&&c.setSize(M,x);for(let S=0;S<A.length;S++){let P=A[S];P.setSize&&P.setSize(M,x)}},this.setEffects=function(M){A=M,_=A.length>0&&A[0].isRenderPass===!0;let x=a.width,S=a.height;A.length>0&&o===null&&(o=new Ye(x,S,{type:sn,depthBuffer:!1,stencilBuffer:!1}),c=new Ye(x,S,{type:sn,depthBuffer:!1,stencilBuffer:!1}));let P=i===!0&&A.some(E=>E.needsDepthTexture===!0);P!==(a.depthTexture!==null)&&(P===!0&&l===null&&(l=new ei(x,S),r===!0&&(l.format=xi,l.type=Rs)),a.dispose(),a.depthTexture=P?l:null,a.resolveDepthBuffer=P,a.storeMultisampledDepthBuffer=P);for(let E=0;E<A.length;E++){let N=A[E];N.setSize&&N.setSize(x,S),P&&N.needsDepthTexture===!0&&N.setDepthTexture&&N.setDepthTexture(l)}},this.begin=function(M,x){if(m||M.toneMapping===$n&&A.length===0)return!1;if(y=x,x!==null){let S=x.width,P=x.height;(a.width!==S||a.height!==P)&&this.setSize(S,P)}return _===!1&&M.setRenderTarget(a),g=M.toneMapping,M.toneMapping=$n,!0},this.hasRenderPass=function(){return _},this.end=function(M){M.toneMapping=g,m=!0;let x=performance.now(),S=(x-T)/1e3;T=x;let P=a,E=o;for(let N=0;N<A.length;N++){let k=A[N];k.enabled!==!1&&(k.render(M,E,P,S),k.needsSwap!==!1&&(P=E,E=E===o?c:o))}if(p!==M.outputColorSpace||v!==M.toneMapping){p=M.outputColorSpace,v=M.toneMapping,f.defines={},ye.getTransfer(p)===Ce&&(f.defines.SRGB_TRANSFER="");let N=n1[v];N&&(f.defines[N]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=P.texture,M.setRenderTarget(y),M.render(u,d),y=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),h.dispose(),f.dispose()}}var pg=new $e,mg=new ei(1,1),gg=new ea(1),vg=new Js,xg=new mi,_g=new As,X0=[],$0=[],Y0=new Float32Array(16),Z0=new Float32Array(9),J0=new Float32Array(4);function za(s,t,e){let n=s[0];if(n<=0||n>0)return s;let i=t*e,r=X0[i];if(r===void 0&&(r=new Float32Array(i),X0[i]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,s[a].toArray(r,o)}return r}function cn(s,t){if(s.length!==t.length)return!1;for(let e=0,n=s.length;e<n;e++)if(s[e]!==t[e])return!1;return!0}function hn(s,t){for(let e=0,n=t.length;e<n;e++)s[e]=t[e]}function Ju(s,t){let e=$0[t];e===void 0&&(e=new Int32Array(t),$0[t]=e);for(let n=0;n!==t;++n)e[n]=s.allocateTextureUnit();return e}function s1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1f(this.addr,t),e[0]=t)}function r1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(cn(e,t))return;s.uniform2fv(this.addr,t),hn(e,t)}}function a1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(s.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(cn(e,t))return;s.uniform3fv(this.addr,t),hn(e,t)}}function o1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(cn(e,t))return;s.uniform4fv(this.addr,t),hn(e,t)}}function l1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(cn(e,t))return;s.uniformMatrix2fv(this.addr,!1,t),hn(e,t)}else{if(cn(e,n))return;J0.set(n),s.uniformMatrix2fv(this.addr,!1,J0),hn(e,n)}}function c1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(cn(e,t))return;s.uniformMatrix3fv(this.addr,!1,t),hn(e,t)}else{if(cn(e,n))return;Z0.set(n),s.uniformMatrix3fv(this.addr,!1,Z0),hn(e,n)}}function h1(s,t){let e=this.cache,n=t.elements;if(n===void 0){if(cn(e,t))return;s.uniformMatrix4fv(this.addr,!1,t),hn(e,t)}else{if(cn(e,n))return;Y0.set(n),s.uniformMatrix4fv(this.addr,!1,Y0),hn(e,n)}}function u1(s,t){let e=this.cache;t=Number(t),e[0]!==t&&(s.uniform1i(this.addr,t),e[0]=t)}function f1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(cn(e,t))return;s.uniform2iv(this.addr,t),hn(e,t)}}function d1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(cn(e,t))return;s.uniform3iv(this.addr,t),hn(e,t)}}function p1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(cn(e,t))return;s.uniform4iv(this.addr,t),hn(e,t)}}function m1(s,t){let e=this.cache;e[0]!==t&&(s.uniform1ui(this.addr,t),e[0]=t)}function g1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(s.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(cn(e,t))return;s.uniform2uiv(this.addr,t),hn(e,t)}}function v1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(s.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(cn(e,t))return;s.uniform3uiv(this.addr,t),hn(e,t)}}function x1(s,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(s.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(cn(e,t))return;s.uniform4uiv(this.addr,t),hn(e,t)}}function Ku(s){return s.version===0&&(s.compareFunction=ju,s.needsUpdate=!0),s}function _1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Ku(mg):r=pg,e.setTexture2D(t||r,i)}function y1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture3D(t||xg,i)}function A1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Ku(gg):r=_g,e.setTextureCube(t||r,i)}function M1(s,t,e){let n=this.cache,i=e.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),e.setTexture2DArray(t||vg,i)}function S1(s){switch(s){case 5126:return s1;case 35664:return r1;case 35665:return a1;case 35666:return o1;case 35674:return l1;case 35675:return c1;case 35676:return h1;case 5124:case 35670:return u1;case 35667:case 35671:return f1;case 35668:case 35672:return d1;case 35669:case 35673:return p1;case 5125:return m1;case 36294:return g1;case 36295:return v1;case 36296:return x1;case 35678:case 36198:case 36298:case 36306:case 35682:return _1;case 35679:case 36299:case 36307:return y1;case 35680:case 36300:case 36308:case 36293:return A1;case 36289:case 36303:case 36311:case 36292:return M1}}function b1(s,t){s.uniform1fv(this.addr,t)}function w1(s,t){let e=za(t,this.size,2);s.uniform2fv(this.addr,e)}function T1(s,t){let e=za(t,this.size,3);s.uniform3fv(this.addr,e)}function E1(s,t){let e=za(t,this.size,4);s.uniform4fv(this.addr,e)}function C1(s,t){let e=za(t,this.size,4);s.uniformMatrix2fv(this.addr,!1,e)}function R1(s,t){let e=za(t,this.size,9);s.uniformMatrix3fv(this.addr,!1,e)}function P1(s,t){let e=za(t,this.size,16);s.uniformMatrix4fv(this.addr,!1,e)}function I1(s,t){s.uniform1iv(this.addr,t)}function L1(s,t){s.uniform2iv(this.addr,t)}function N1(s,t){s.uniform3iv(this.addr,t)}function D1(s,t){s.uniform4iv(this.addr,t)}function F1(s,t){s.uniform1uiv(this.addr,t)}function U1(s,t){s.uniform2uiv(this.addr,t)}function O1(s,t){s.uniform3uiv(this.addr,t)}function B1(s,t){s.uniform4uiv(this.addr,t)}function z1(s,t,e){let n=this.cache,i=t.length,r=Ju(e,i);cn(n,r)||(s.uniform1iv(this.addr,r),hn(n,r));let a;this.type===s.SAMPLER_2D_SHADOW?a=Ku(mg):a=pg;for(let o=0;o!==i;++o)e.setTexture2D(t[o]||a,r[o])}function k1(s,t,e){let n=this.cache,i=t.length,r=Ju(e,i);cn(n,r)||(s.uniform1iv(this.addr,r),hn(n,r));for(let a=0;a!==i;++a)e.setTexture3D(t[a]||xg,r[a])}function V1(s,t,e){let n=this.cache,i=t.length,r=Ju(e,i);cn(n,r)||(s.uniform1iv(this.addr,r),hn(n,r));let a;this.type===s.SAMPLER_CUBE_SHADOW?a=Ku(gg):a=_g;for(let o=0;o!==i;++o)e.setTextureCube(t[o]||a,r[o])}function G1(s,t,e){let n=this.cache,i=t.length,r=Ju(e,i);cn(n,r)||(s.uniform1iv(this.addr,r),hn(n,r));for(let a=0;a!==i;++a)e.setTexture2DArray(t[a]||vg,r[a])}function H1(s){switch(s){case 5126:return b1;case 35664:return w1;case 35665:return T1;case 35666:return E1;case 35674:return C1;case 35675:return R1;case 35676:return P1;case 5124:case 35670:return I1;case 35667:case 35671:return L1;case 35668:case 35672:return N1;case 35669:case 35673:return D1;case 5125:return F1;case 36294:return U1;case 36295:return O1;case 36296:return B1;case 35678:case 36198:case 36298:case 36306:case 35682:return z1;case 35679:case 36299:case 36307:return k1;case 35680:case 36300:case 36308:case 36293:return V1;case 36289:case 36303:case 36311:case 36292:return G1}}var qd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=S1(e.type)}},Xd=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=H1(e.type)}},$d=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let i=this.seq;for(let r=0,a=i.length;r!==a;++r){let o=i[r];o.setValue(t,e[o.id],n)}}},Hd=/(\w+)(\])?(\[|\.)?/g;function K0(s,t){s.seq.push(t),s.map[t.id]=t}function j1(s,t,e){let n=s.name,i=n.length;for(Hd.lastIndex=0;;){let r=Hd.exec(n),a=Hd.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===i){K0(e,l===void 0?new qd(o,s,t):new Xd(o,s,t));break}else{let f=e.map[o];f===void 0&&(f=new $d(o),K0(e,f)),e=f}}}var Oa=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);j1(o,c,this)}let i=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?i.push(a):r.push(a);i.length>0&&(this.seq=i.concat(r))}setValue(t,e,n,i){let r=this.map[e];r!==void 0&&r.setValue(t,n,i)}setOptional(t,e,n){let i=e[n];i!==void 0&&this.setValue(t,n,i)}static upload(t,e,n,i){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,i)}}static seqWithValue(t,e){let n=[];for(let i=0,r=t.length;i!==r;++i){let a=t[i];a.id in e&&n.push(a)}return n}};function Q0(s,t,e){let n=s.createShader(t);return s.shaderSource(n,e),s.compileShader(n),n}var W1=37297,q1=0;function X1(s,t){let e=s.split(`
`),n=[],i=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=i;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var tg=new he;function $1(s){ye._getMatrix(tg,ye.workingColorSpace,s);let t=`mat3( ${tg.elements.map(e=>e.toFixed(4))} )`;switch(ye.getTransfer(s)){case qr:return[t,"LinearTransferOETF"];case Ce:return[t,"sRGBTransferOETF"];default:return It("WebGLProgram: Unsupported color space: ",s),[t,"LinearTransferOETF"]}}function eg(s,t,e){let n=s.getShaderParameter(t,s.COMPILE_STATUS),r=(s.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+X1(s.getShaderSource(t),o)}else return r}function Y1(s,t){let e=$1(t);return[`vec4 ${s}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Z1={[Cu]:"Linear",[Ru]:"Reinhard",[Pu]:"Cineon",[Iu]:"ACESFilmic",[Nu]:"AgX",[Du]:"Neutral",[Lu]:"Custom"};function J1(s,t){let e=Z1[t];return e===void 0?(It("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var $u=new R;function K1(){ye.getLuminanceCoefficients($u);let s=$u.x.toFixed(4),t=$u.y.toFixed(4),e=$u.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Q1(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(gc).join(`
`)}function tM(s){let t=[];for(let e in s){let n=s[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function eM(s,t){let e={},n=s.getProgramParameter(t,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(t,i),a=r.name,o=1;r.type===s.FLOAT_MAT2&&(o=2),r.type===s.FLOAT_MAT3&&(o=3),r.type===s.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:s.getAttribLocation(t,a),locationSize:o}}return e}function gc(s){return s!==""}function ng(s,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ig(s,t){return s.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var nM=/^[ \t]*#include +<([\w\d./]+)>/gm;function Yd(s){return s.replace(nM,iM)}function iM(s,t){let e=ge[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Yd(e)}var sM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function sg(s){return s.replace(sM,rM)}function rM(s,t,e,n){let i="";for(let r=parseInt(t);r<parseInt(e);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function rg(s){let t=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?t+=`
#define HIGH_PRECISION`:s.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var aM={[Sa]:"SHADOWMAP_TYPE_PCF",[cr]:"SHADOWMAP_TYPE_VSM"};function oM(s){return aM[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var lM={[Di]:"ENVMAP_MODE_REFRACTION"};function cM(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":lM[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var hM={[Ea]:"ENVMAP_BLENDING_MULTIPLY",[_d]:"ENVMAP_BLENDING_MIX",[yd]:"ENVMAP_BLENDING_ADD"};function uM(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":hM[s.combine]||"ENVMAP_BLENDING_NONE"}function fM(s,t,e,n){let i=s.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=oM(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=cM(e),f=uM(e),u=Q1(e),d=tM(r),p=i.createProgram(),v,m,g=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(v=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(gc).join(`
`),v.length>0&&(v+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(gc).join(`
`),m.length>0&&(m+=`
`)):(v=[rg(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(gc).join(`
`),m=[rg(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==$n?"#define TONE_MAPPING":"",e.toneMapping!==$n?ge.tonemapping_pars_fragment:"",e.toneMapping!==$n?J1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ge.colorspace_pars_fragment,Y1("linearToOutputTexel",e.outputColorSpace),K1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(gc).join(`
`)),a=Yd(a),a=ng(a,e),a=ig(a,e),o=Yd(o),o=ng(o,e),o=ig(o,e),a=sg(a),o=sg(o),e.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,v=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+v,m=["#define varying in",e.glslVersion===Ps?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ps?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let y=g+v+a,A=g+m+o,_=Q0(i,i.VERTEX_SHADER,y),T=Q0(i,i.FRAGMENT_SHADER,A);i.attachShader(p,_),i.attachShader(p,T),e.index0AttributeName!==void 0?i.bindAttribLocation(p,0,e.index0AttributeName):e.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function M(E){if(s.debug.checkShaderErrors){let N=i.getProgramInfoLog(p)||"",k=i.getShaderInfoLog(_)||"",D=i.getShaderInfoLog(T)||"",V=N.trim(),H=k.trim(),J=D.trim(),F=!0,K=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(F=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,_,T);else{let j=eg(i,_,"vertex"),B=eg(i,T,"fragment");$t("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+E.name+`
Material Type: `+E.type+`

Program Info Log: `+V+`
`+j+`
`+B)}else V!==""?It("WebGLProgram: Program Info Log:",V):(H===""||J==="")&&(K=!1);K&&(E.diagnostics={runnable:F,programLog:V,vertexShader:{log:H,prefix:v},fragmentShader:{log:J,prefix:m}})}i.deleteShader(_),i.deleteShader(T),x=new Oa(i,p),S=eM(i,p)}let x;this.getUniforms=function(){return x===void 0&&M(this),x};let S;this.getAttributes=function(){return S===void 0&&M(this),S};let P=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return P===!1&&(P=i.getProgramParameter(p,W1)),P},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=q1++,this.cacheKey=t,this.usedTimes=1,this.program=p,this.vertexShader=_,this.fragmentShader=T,this}var dM=0,Zd=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let i=this._getShaderCacheForMaterial(t);return i.has(e)===!1&&(i.add(e),e.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Jd(t),e.set(t,n)),n}},Jd=class{constructor(t){this.id=dM++,this.code=t,this.usedTimes=0}};function pM(s){return s===es||s===Da||s===Fa}function mM(s,t,e,n,i,r){let a=new Ks,o=new Zd,c=new Set,l=[],h=new Map,f=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(x){return c.add(x),x===0?"uv":`uv${x}`}function p(x,S,P,E,N,k){let D=E.fog,V=N.geometry,H=x.isMeshStandardMaterial||x.isMeshLambertMaterial||x.isMeshPhongMaterial?E.environment:null,J=x.isMeshStandardMaterial||x.isMeshLambertMaterial&&!x.envMap||x.isMeshPhongMaterial&&!x.envMap,F=t.get(x.envMap||H,J),K=u[x.type],j=n.precision;x.precision!==null&&(j=n.getMaxPrecision(x.precision),j!==x.precision&&It("WebGLProgram.getParameters:",x.precision,"not supported, using",j,"instead."));let B=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,q=B!==void 0?B.length:0,W=0;V.morphAttributes.position!==void 0&&(W=1),V.morphAttributes.normal!==void 0&&(W=2),V.morphAttributes.color!==void 0&&(W=3);let rt,O,st,ht;if(K){let _t=_i[K];rt=_t.vertexShader,O=_t.fragmentShader}else{rt=x.vertexShader,O=x.fragmentShader;let _t=o.getVertexShaderStage(x),ne=o.getFragmentShaderStage(x);o.update(x,_t,ne),st=_t.id,ht=ne.id}let Lt=s.getRenderTarget(),mt=s.state.buffers.depth.getReversed(),Nt=N.isInstancedMesh===!0,ue=N.isBatchedMesh===!0,pt=!!x.map,kt=!!x.matcap,Jt=!!F,et=Jt&&F.isPMREMTexture===!0,gt=!!x.aoMap,dt=!!x.lightMap,Ot=!!x.bumpMap&&x.wireframe===!1,wt=!!x.normalMap,fe=!!x.displacementMap,Xt=!!x.emissiveMap,U=!!x.metalnessMap,X=!!x.roughnessMap,St=x.anisotropy>0,I=x.clearcoat>0,Kt=x.diffuseRoughness>0,jt=x.dispersion>0,Ht=x.retroreflectivity>0,ut=x.iridescence>0,xe=x.sheen>0,Ft=x.transmission>0,Vt=St&&!!x.anisotropyMap,C=I&&!!x.clearcoatMap,b=I&&!!x.clearcoatNormalMap,G=I&&!!x.clearcoatRoughnessMap,at=Kt&&!!x.diffuseRoughnessMap,it=ut&&!!x.iridescenceMap,xt=ut&&!!x.iridescenceThicknessMap,At=xe&&!!x.sheenColorMap,tt=xe&&!!x.sheenRoughnessMap,nt=!!x.specularMap,yt=!!x.specularColorMap,Pt=!!x.specularIntensityMap,L=Ft&&!!x.transmissionMap,Z=Ft&&!!x.thicknessMap,ft=!!x.gradientMap,vt=!!x.alphaMap,Mt=x.alphaTest>0,Et=!!x.alphaHash,Qt=!!x.extensions,lt=$n;x.toneMapped&&(Lt===null||Lt.isXRRenderTarget===!0)&&(lt=s.toneMapping);let ee=et?F.isCompressedCubeTexture?F.image[0].mipmaps:F.mipmaps:null,zt={shaderID:K,shaderType:x.type,shaderName:x.name,vertexShader:rt,fragmentShader:O,defines:x.defines,customVertexShaderID:st,customFragmentShaderID:ht,isRawShaderMaterial:x.isRawShaderMaterial===!0,glslVersion:x.glslVersion,precision:j,batching:ue,batchingColor:ue&&N._colorsTexture!==null,instancing:Nt,instancingColor:Nt&&N.instanceColor!==null,instancingMorph:Nt&&N.morphTexture!==null,outputColorSpace:Lt===null?s.outputColorSpace:Lt.isXRRenderTarget===!0?Lt.texture.colorSpace:ye.workingColorSpace,alphaToCoverage:!!x.alphaToCoverage,map:pt,matcap:kt,envMap:Jt,envMapMode:Jt&&F.mapping,envMapPMREM:et,envMapMaxLod:et?ee.length-1:null,envMapSize:et?ee[0].width:null,aoMap:gt,lightMap:dt,bumpMap:Ot,normalMap:wt,displacementMap:fe,emissiveMap:Xt,normalMapObjectSpace:wt&&x.normalMapType===Td,normalMapTangentSpace:wt&&x.normalMapType===Fi,packedNormalMap:wt&&x.normalMapType===Fi&&pM(x.normalMap.format),metalnessMap:U,roughnessMap:X,anisotropy:St,anisotropyMap:Vt,clearcoat:I,clearcoatMap:C,clearcoatNormalMap:b,clearcoatRoughnessMap:G,diffuseRoughness:Kt,diffuseRoughnessMap:at,dispersion:jt,retroreflection:Ht,iridescence:ut,iridescenceMap:it,iridescenceThicknessMap:xt,sheen:xe,sheenColorMap:At,sheenRoughnessMap:tt,specularMap:nt,specularColorMap:yt,specularIntensityMap:Pt,transmission:Ft,transmissionMap:L,thicknessMap:Z,gradientMap:ft,opaque:x.transparent===!1&&x.blending===hr&&x.alphaToCoverage===!1,alphaMap:vt,alphaTest:Mt,alphaHash:Et,combine:x.combine,mapUv:pt&&d(x.map.channel),aoMapUv:gt&&d(x.aoMap.channel),lightMapUv:dt&&d(x.lightMap.channel),bumpMapUv:Ot&&d(x.bumpMap.channel),normalMapUv:wt&&d(x.normalMap.channel),displacementMapUv:fe&&d(x.displacementMap.channel),emissiveMapUv:Xt&&d(x.emissiveMap.channel),metalnessMapUv:U&&d(x.metalnessMap.channel),roughnessMapUv:X&&d(x.roughnessMap.channel),anisotropyMapUv:Vt&&d(x.anisotropyMap.channel),clearcoatMapUv:C&&d(x.clearcoatMap.channel),clearcoatNormalMapUv:b&&d(x.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:G&&d(x.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:at&&d(x.diffuseRoughnessMap.channel),iridescenceMapUv:it&&d(x.iridescenceMap.channel),iridescenceThicknessMapUv:xt&&d(x.iridescenceThicknessMap.channel),sheenColorMapUv:At&&d(x.sheenColorMap.channel),sheenRoughnessMapUv:tt&&d(x.sheenRoughnessMap.channel),specularMapUv:nt&&d(x.specularMap.channel),specularColorMapUv:yt&&d(x.specularColorMap.channel),specularIntensityMapUv:Pt&&d(x.specularIntensityMap.channel),transmissionMapUv:L&&d(x.transmissionMap.channel),thicknessMapUv:Z&&d(x.thicknessMap.channel),alphaMapUv:vt&&d(x.alphaMap.channel),vertexTangents:!!V.attributes.tangent&&(wt||St),vertexNormals:!!V.attributes.normal,vertexColors:x.vertexColors,vertexAlphas:x.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,pointsUvs:N.isPoints===!0&&!!V.attributes.uv&&(pt||vt),fog:!!D,useFog:x.fog===!0,fogExp2:!!D&&D.isFogExp2,flatShading:x.wireframe===!1&&(x.flatShading===!0||V.attributes.normal===void 0&&wt===!1&&(x.isMeshLambertMaterial||x.isMeshPhongMaterial||x.isMeshStandardMaterial||x.isMeshPhysicalMaterial)),sizeAttenuation:x.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:mt,skinning:N.isSkinnedMesh===!0,hasPositionAttribute:V.attributes.position!==void 0,morphTargets:V.morphAttributes.position!==void 0,morphNormals:V.morphAttributes.normal!==void 0,morphColors:V.morphAttributes.color!==void 0,morphTargetsCount:q,morphTextureStride:W,numSunLights:S.sun.length,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numSunLightShadows:S.sunShadowMap.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbeGrids:k.filter(_t=>_t.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:x.dithering,shadowMapEnabled:s.shadowMap.enabled&&P.length>0,shadowMapType:s.shadowMap.type,toneMapping:lt,decodeVideoTexture:pt&&x.map.isVideoTexture===!0&&ye.getTransfer(x.map.colorSpace)===Ce,decodeVideoTextureEmissive:Xt&&x.emissiveMap.isVideoTexture===!0&&ye.getTransfer(x.emissiveMap.colorSpace)===Ce,premultipliedAlpha:x.premultipliedAlpha,doubleSided:x.side===Ze,flipSided:x.side===Tn,useDepthPacking:x.depthPacking>=0,depthPacking:x.depthPacking||0,index0AttributeName:x.index0AttributeName,extensionClipCullDistance:Qt&&x.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Qt&&x.extensions.multiDraw===!0||ue)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:x.customProgramCacheKey()};return zt.vertexUv1s=c.has(1),zt.vertexUv2s=c.has(2),zt.vertexUv3s=c.has(3),c.clear(),zt}function v(x){let S=[];if(x.shaderID?S.push(x.shaderID):(S.push(x.customVertexShaderID),S.push(x.customFragmentShaderID)),x.defines!==void 0)for(let P in x.defines)S.push(P),S.push(x.defines[P]);return x.isRawShaderMaterial===!1&&(m(S,x),g(S,x)),S.push(x.customProgramCacheKey),S.join()}function m(x,S){x.push(S.precision),x.push(S.outputColorSpace),x.push(S.envMapMode),x.push(S.envMapPMREM),x.push(S.envMapMaxLod),x.push(S.envMapSize),x.push(S.mapUv),x.push(S.alphaMapUv),x.push(S.lightMapUv),x.push(S.aoMapUv),x.push(S.bumpMapUv),x.push(S.normalMapUv),x.push(S.displacementMapUv),x.push(S.emissiveMapUv),x.push(S.metalnessMapUv),x.push(S.roughnessMapUv),x.push(S.anisotropyMapUv),x.push(S.clearcoatMapUv),x.push(S.clearcoatNormalMapUv),x.push(S.clearcoatRoughnessMapUv),x.push(S.diffuseRoughnessMapUv),x.push(S.iridescenceMapUv),x.push(S.iridescenceThicknessMapUv),x.push(S.sheenColorMapUv),x.push(S.sheenRoughnessMapUv),x.push(S.specularMapUv),x.push(S.specularColorMapUv),x.push(S.specularIntensityMapUv),x.push(S.transmissionMapUv),x.push(S.thicknessMapUv),x.push(S.combine),x.push(S.fogExp2),x.push(S.sizeAttenuation),x.push(S.morphTargetsCount),x.push(S.numSunLights),x.push(S.numDirLights),x.push(S.numPointLights),x.push(S.numSpotLights),x.push(S.numSpotLightMaps),x.push(S.numHemiLights),x.push(S.numRectAreaLights),x.push(S.numSunLightShadows),x.push(S.numDirLightShadows),x.push(S.numPointLightShadows),x.push(S.numSpotLightShadows),x.push(S.numSpotLightShadowsWithMaps),x.push(S.numLightProbeGrids),x.push(S.shadowMapType),x.push(S.toneMapping),x.push(S.numClippingPlanes),x.push(S.numClipIntersection),x.push(S.depthPacking)}function g(x,S){a.disableAll(),S.instancing&&a.enable(0),S.instancingColor&&a.enable(1),S.instancingMorph&&a.enable(2),S.matcap&&a.enable(3),S.envMap&&a.enable(4),S.normalMapObjectSpace&&a.enable(5),S.normalMapTangentSpace&&a.enable(6),S.clearcoat&&a.enable(7),S.iridescence&&a.enable(8),S.alphaTest&&a.enable(9),S.vertexColors&&a.enable(10),S.vertexAlphas&&a.enable(11),S.vertexUv1s&&a.enable(12),S.vertexUv2s&&a.enable(13),S.vertexUv3s&&a.enable(14),S.vertexTangents&&a.enable(15),S.anisotropy&&a.enable(16),S.alphaHash&&a.enable(17),S.batching&&a.enable(18),S.dispersion&&a.enable(19),S.retroreflection&&a.enable(24),S.diffuseRoughness&&a.enable(25),S.batchingColor&&a.enable(20),S.gradientMap&&a.enable(21),S.packedNormalMap&&a.enable(22),S.vertexNormals&&a.enable(23),x.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reversedDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.decodeVideoTextureEmissive&&a.enable(20),S.alphaToCoverage&&a.enable(21),S.numLightProbeGrids>0&&a.enable(22),S.hasPositionAttribute&&a.enable(23),x.push(a.mask)}function y(x){let S=u[x.type],P;if(S){let E=_i[S];P=zd.clone(E.uniforms)}else P=x.uniforms;return P}function A(x,S){let P=h.get(S);return P!==void 0?++P.usedTimes:(P=new fM(s,S,x,i),l.push(P),h.set(S,P)),P}function _(x){if(--x.usedTimes===0){let S=l.indexOf(x);l[S]=l[l.length-1],l.pop(),h.delete(x.cacheKey),x.destroy()}}function T(x){o.remove(x)}function M(){o.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:y,acquireProgram:A,releaseProgram:_,releaseShaderCache:T,programs:l,dispose:M}}function gM(){let s=new WeakMap;function t(a){return s.has(a)}function e(a){let o=s.get(a);return o===void 0&&(o={},s.set(a,o)),o}function n(a){s.delete(a)}function i(a,o,c){s.get(a)[o]=c}function r(){s=new WeakMap}return{has:t,get:e,remove:n,update:i,dispose:r}}function vM(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.material.id!==t.material.id?s.material.id-t.material.id:s.materialVariant!==t.materialVariant?s.materialVariant-t.materialVariant:s.z!==t.z?s.z-t.z:s.id-t.id}function ag(s,t){return s.groupOrder!==t.groupOrder?s.groupOrder-t.groupOrder:s.renderOrder!==t.renderOrder?s.renderOrder-t.renderOrder:s.z!==t.z?t.z-s.z:s.id-t.id}function og(){let s=[],t=0,e=[],n=[],i=[];function r(){t=0,e.length=0,n.length=0,i.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,p,v,m,g){let y=s[t];return y===void 0?(y={id:u.id,object:u,geometry:d,material:p,materialVariant:a(u),groupOrder:v,renderOrder:u.renderOrder,z:m,group:g},s[t]=y):(y.id=u.id,y.object=u,y.geometry=d,y.material=p,y.materialVariant=a(u),y.groupOrder=v,y.renderOrder=u.renderOrder,y.z=m,y.group=g),t++,y}function c(u,d,p,v,m,g,y){y.reversedDepth===!0&&(m=-m);let A=o(u,d,p,v,m,g);p.transmission>0?n.push(A):p.transparent===!0?i.push(A):e.push(A)}function l(u,d,p,v,m,g){let y=o(u,d,p,v,m,g);p.transmission>0?n.unshift(y):p.transparent===!0?i.unshift(y):e.unshift(y)}function h(u,d){e.length>1&&e.sort(u||vM),n.length>1&&n.sort(d||ag),i.length>1&&i.sort(d||ag)}function f(){for(let u=t,d=s.length;u<d;u++){let p=s[u];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:e,transmissive:n,transparent:i,init:r,push:c,unshift:l,finish:f,sort:h}}function xM(){let s=new WeakMap;function t(n,i){let r=s.get(n),a;return r===void 0?(a=new og,s.set(n,[a])):i>=r.length?(a=new og,r.push(a)):a=r[i],a}function e(){s=new WeakMap}return{get:t,dispose:e}}function _M(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new R,color:new Bt};break;case"SpotLight":e={position:new R,direction:new R,color:new Bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new R,color:new Bt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new R,skyColor:new Bt,groundColor:new Bt};break;case"RectAreaLight":e={color:new Bt,position:new R,halfWidth:new R,halfHeight:new R};break}return s[t.id]=e,e}}}function yM(){let s={};return{get:function(t){if(s[t.id]!==void 0)return s[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ct,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[t.id]=e,e}}}var AM=0;function MM(s,t){return(t.castShadow?2:0)-(s.castShadow?2:0)+(t.map?1:0)-(s.map?1:0)}function SM(s){let t=new _M,e=yM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new R,r=new Yt,a=new Yt;function o(l){let h=0,f=0,u=0,d=0,p=0,v=0,m=0,g=0,y=0,A=0,_=0,T=0,M=0,x=0,S=0,P=0;l.sort(MM);for(let N=0,k=l.length;N<k;N++){let D=l[N],V=D.color,H=D.intensity,J=D.distance,F=null;if(D.shadow&&D.shadow.map&&(D.shadow.map.texture.format===es?F=D.shadow.map.texture:F=D.shadow.map.depthTexture||D.shadow.map.texture),D.isAmbientLight)h+=V.r*H,f+=V.g*H,u+=V.b*H;else if(D.isSunLight){let K=t.get(D);if(K.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let j=D.shadow,B=e.get(D);B.shadowIntensity=j.intensity,B.shadowBias=j.bias,B.shadowNormalBias=j.normalBias,B.shadowRadius=j.radius,B.shadowMapSize.copy(j.mapSize).multiply(j.getFrameExtents()),n.sunShadow[p]=B,n.sunShadowMap[p]=F;let q=j.getViewportCount();for(let W=0;W<q;W++)n.sunShadowMatrix[v+W]=j.getMatrix(W),n.sunShadowCascade[v+W]=j._cascadeData[W];v+=q,p++}n.sun[d]=K,d++}else if(D.isDirectionalLight){let K=t.get(D);if(K.color.copy(D.color).multiplyScalar(D.intensity),D.castShadow){let j=D.shadow,B=e.get(D);B.shadowIntensity=j.intensity,B.shadowBias=j.bias,B.shadowNormalBias=j.normalBias,B.shadowRadius=j.radius,B.shadowMapSize=j.mapSize,n.directionalShadow[m]=B,n.directionalShadowMap[m]=F,n.directionalShadowMatrix[m]=D.shadow.matrix,T++}n.directional[m]=K,m++}else if(D.isSpotLight){let K=t.get(D);K.position.setFromMatrixPosition(D.matrixWorld),K.color.copy(V).multiplyScalar(H),K.distance=J,K.coneCos=Math.cos(D.angle),K.penumbraCos=Math.cos(D.angle*(1-D.penumbra)),K.decay=D.decay,n.spot[y]=K;let j=D.shadow;if(D.map&&(n.spotLightMap[S]=D.map,S++,j.updateMatrices(D),D.castShadow&&P++),n.spotLightMatrix[y]=j.matrix,D.castShadow){let B=e.get(D);B.shadowIntensity=j.intensity,B.shadowBias=j.bias,B.shadowNormalBias=j.normalBias,B.shadowRadius=j.radius,B.shadowMapSize=j.mapSize,n.spotShadow[y]=B,n.spotShadowMap[y]=F,x++}y++}else if(D.isRectAreaLight){let K=t.get(D);K.color.copy(V).multiplyScalar(H),K.halfWidth.set(D.width*.5,0,0),K.halfHeight.set(0,D.height*.5,0),n.rectArea[A]=K,A++}else if(D.isPointLight){let K=t.get(D);if(K.color.copy(D.color).multiplyScalar(D.intensity),K.distance=D.distance,K.decay=D.decay,D.castShadow){let j=D.shadow,B=e.get(D);B.shadowIntensity=j.intensity,B.shadowBias=j.bias,B.shadowNormalBias=j.normalBias,B.shadowRadius=j.radius,B.shadowMapSize=j.mapSize,B.shadowCameraNear=j.camera.near,B.shadowCameraFar=j.camera.far,n.pointShadow[g]=B,n.pointShadowMap[g]=F,n.pointShadowMatrix[g]=D.shadow.matrix,M++}n.point[g]=K,g++}else if(D.isHemisphereLight){let K=t.get(D);K.skyColor.copy(D.color).multiplyScalar(H),K.groundColor.copy(D.groundColor).multiplyScalar(H),n.hemi[_]=K,_++}}A>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=Dt.LTC_FLOAT_1,n.rectAreaLTC2=Dt.LTC_FLOAT_2):(n.rectAreaLTC1=Dt.LTC_HALF_1,n.rectAreaLTC2=Dt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=u;let E=n.hash;(E.sunLength!==d||E.directionalLength!==m||E.pointLength!==g||E.spotLength!==y||E.rectAreaLength!==A||E.hemiLength!==_||E.numSunShadows!==p||E.numDirectionalShadows!==T||E.numPointShadows!==M||E.numSpotShadows!==x||E.numSpotMaps!==S)&&(n.sun.length=d,n.directional.length=m,n.spot.length=y,n.rectArea.length=A,n.point.length=g,n.hemi.length=_,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=v,n.sunShadowCascade.length=v,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.directionalShadowMatrix.length=T,n.pointShadow.length=M,n.pointShadowMap.length=M,n.pointShadowMatrix.length=M,n.spotShadow.length=x,n.spotShadowMap.length=x,n.spotLightMatrix.length=x+S-P,n.spotLightMap.length=S,n.numSpotLightShadowsWithMaps=P,E.sunLength=d,E.directionalLength=m,E.pointLength=g,E.spotLength=y,E.rectAreaLength=A,E.hemiLength=_,E.numSunShadows=p,E.numDirectionalShadows=T,E.numPointShadows=M,E.numSpotShadows=x,E.numSpotMaps=S,n.version=AM++)}function c(l,h){let f=0,u=0,d=0,p=0,v=0,m=0,g=h.matrixWorldInverse;for(let y=0,A=l.length;y<A;y++){let _=l[y];if(_.isSunLight){let T=n.sun[f];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(g),f++}else if(_.isDirectionalLight){let T=n.directional[u];T.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(i),T.direction.transformDirection(g),u++}else if(_.isSpotLight){let T=n.spot[p];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),T.direction.setFromMatrixPosition(_.matrixWorld),i.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(i),T.direction.transformDirection(g),p++}else if(_.isRectAreaLight){let T=n.rectArea[v];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),a.identity(),r.copy(_.matrixWorld),r.premultiply(g),a.extractRotation(r),T.halfWidth.set(_.width*.5,0,0),T.halfHeight.set(0,_.height*.5,0),T.halfWidth.applyMatrix4(a),T.halfHeight.applyMatrix4(a),v++}else if(_.isPointLight){let T=n.point[d];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(g),d++}else if(_.isHemisphereLight){let T=n.hemi[m];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(g),m++}}}return{setup:o,setupView:c,state:n}}function lg(s){let t=new SM(s),e=[],n=[],i=[];function r(f){h.camera=f,e.length=0,n.length=0,i.length=0}function a(f){f.isLightProbeGrid?i.push(f):e.push(f)}function o(f){n.push(f)}function c(){t.setup(e),i.sort((f,u)=>f.priority-u.priority||f.id-u.id)}function l(f){t.setupView(e,f)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function bM(s){let t=new WeakMap;function e(i,r=0){let a=t.get(i),o;return a===void 0?(o=new lg(s),t.set(i,[o])):r>=a.length?(o=new lg(s),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var wM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,TM=`uniform sampler2D shadow_pass;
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
}`,EM=[new R(1,0,0),new R(-1,0,0),new R(0,1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1)],CM=[new R(0,-1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1),new R(0,-1,0),new R(0,-1,0)],cg=new Yt,mc=new R,jd=new R;function RM(s,t,e){let n=new Ri,i=new ct,r=new ct,a=new re,o=new pa,c=new ma,l={},h=e.maxTextureSize,f={[Xn]:Tn,[Tn]:Xn,[Ze]:Ze},u=new wn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ct},radius:{value:4}},vertexShader:wM,fragmentShader:TM}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let p=new ae;p.setAttribute("position",new se(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let v=new ve(p,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Sa;let g=this.type;this.render=function(M,x,S){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;this.type===sd&&(It("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Sa);let P=s.getRenderTarget(),E=s.getActiveCubeFace(),N=s.getActiveMipmapLevel(),k=s.state;k.setBlending(Cs),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let D=g!==this.type;D&&x.traverse(function(V){V.material&&(Array.isArray(V.material)?V.material.forEach(H=>H.needsUpdate=!0):V.material.needsUpdate=!0)});for(let V=0,H=M.length;V<H;V++){let J=M[V],F=J.shadow;if(F===void 0){It("WebGLShadowMap:",J,"has no shadow.");continue}if(F.autoUpdate===!1&&F.needsUpdate===!1)continue;i.copy(F.mapSize);let K=F.getFrameExtents();i.multiply(K),r.copy(F.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/K.x),i.x=r.x*K.x,F.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/K.y),i.y=r.y*K.y,F.mapSize.y=r.y));let j=s.state.buffers.depth.getReversed();if(F.camera._reversedDepth=j,F.map===null||D===!0){if(F.map!==null&&(F.map.depthTexture!==null&&(F.map.depthTexture.dispose(),F.map.depthTexture=null),F.map.dispose()),this.type===cr){if(J.isPointLight){It("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}F.map=new Ye(i.x,i.y,{format:es,type:sn,minFilter:Ae,magFilter:Ae,generateMipmaps:!1}),F.map.texture.name=J.name+".shadowMap",F.map.depthTexture=new ei(i.x,i.y,ln),F.map.depthTexture.name=J.name+".shadowMapDepth",F.map.depthTexture.format=pi,F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Re,F.map.depthTexture.magFilter=Re}else J.isPointLight?(F.map=new Is(i.x),F.map.depthTexture=new ea(i.x,Un)):(F.map=new Ye(i.x,i.y),F.map.depthTexture=new ei(i.x,i.y,Un)),F.map.depthTexture.name=J.name+".shadowMap",F.map.depthTexture.format=pi,this.type===Sa?(F.map.depthTexture.compareFunction=j?Hu:Ua,F.map.depthTexture.minFilter=Ae,F.map.depthTexture.magFilter=Ae):(F.map.depthTexture.compareFunction=null,F.map.depthTexture.minFilter=Re,F.map.depthTexture.magFilter=Re);F.camera.updateProjectionMatrix()}F.map.isWebGLCubeRenderTarget!==!0&&(F.map.width!==i.x||F.map.height!==i.y)&&F.map.setSize(i.x,i.y);let B=F.map.isWebGLCubeRenderTarget?6:F.getViewportCount();J.isPointLight!==!0&&F.updateMatrices(J,S);let q=(F.camera.layers.mask&4294967294)!==0?F.camera.layers:S.layers;for(let W=0;W<B;W++){let rt=F.getCamera(W);if(J.isPointLight){let O=F.camera,st=F.matrix,ht=J.distance||O.far;ht!==O.far&&(O.far=ht,O.updateProjectionMatrix()),mc.setFromMatrixPosition(J.matrixWorld),O.position.copy(mc),jd.copy(O.position),jd.add(EM[W]),O.up.copy(CM[W]),O.lookAt(jd),O.updateMatrixWorld(),st.makeTranslation(-mc.x,-mc.y,-mc.z),cg.multiplyMatrices(O.projectionMatrix,O.matrixWorldInverse),F._frustum.setFromProjectionMatrix(cg,O.coordinateSystem,O.reversedDepth)}if(F.map.isWebGLCubeRenderTarget)s.setRenderTarget(F.map,W),s.clear();else{W===0&&(s.setRenderTarget(F.map),s.clear());let O=F.getViewport(W);a.set(r.x*O.x,r.y*O.y,r.x*O.z,r.y*O.w),k.viewport(a)}n=F.getFrustum(W),_(x,S,rt,J,q,this.type)}F.isPointLightShadow!==!0&&this.type===cr&&y(F,S),F.needsUpdate=!1}g=this.type,m.needsUpdate=!1,s.setRenderTarget(P,E,N)};function y(M,x){let S=t.update(v);u.defines.VSM_SAMPLES!==M.blurSamples&&(u.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null?M.mapPass=new Ye(i.x,i.y,{format:es,type:sn}):(M.mapPass.width!==M.map.width||M.mapPass.height!==M.map.height)&&M.mapPass.setSize(M.map.width,M.map.height),u.uniforms.shadow_pass.value=M.map.depthTexture,u.uniforms.resolution.value.set(M.map.width,M.map.height),u.uniforms.radius.value=M.radius,s.setRenderTarget(M.mapPass),s.clear(),s.renderBufferDirect(x,null,S,u,v,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value.set(M.map.width,M.map.height),d.uniforms.radius.value=M.radius,s.setRenderTarget(M.map),s.clear(),s.renderBufferDirect(x,null,S,d,v,null)}function A(M,x,S,P){let E=null,N=S.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(N!==void 0)E=N;else if(E=S.isPointLight===!0?c:o,s.localClippingEnabled&&x.clipShadows===!0&&Array.isArray(x.clippingPlanes)&&x.clippingPlanes.length!==0||x.displacementMap&&x.displacementScale!==0||x.alphaMap&&x.alphaTest>0||x.map&&x.alphaTest>0||x.alphaToCoverage===!0){let k=E.uuid,D=x.uuid,V=l[k];V===void 0&&(V={},l[k]=V);let H=V[D];H===void 0&&(H=E.clone(),V[D]=H,x.addEventListener("dispose",T)),E=H}if(E.visible=x.visible,E.wireframe=x.wireframe,P===cr?E.side=x.shadowSide!==null?x.shadowSide:x.side:E.side=x.shadowSide!==null?x.shadowSide:f[x.side],E.alphaMap=x.alphaMap,E.alphaTest=x.alphaToCoverage===!0?.5:x.alphaTest,E.map=x.map,E.clipShadows=x.clipShadows,E.clippingPlanes=x.clippingPlanes,E.clipIntersection=x.clipIntersection,E.displacementMap=x.displacementMap,E.displacementScale=x.displacementScale,E.displacementBias=x.displacementBias,E.wireframeLinewidth=x.wireframeLinewidth,E.linewidth=x.linewidth,S.isPointLight===!0&&E.isMeshDistanceMaterial===!0){let k=s.properties.get(E);k.light=S}return E}function _(M,x,S,P,E,N){if(M.visible===!1)return;if(M.layers.test(E)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&N===cr)&&(!M.frustumCulled||M.intersectsFrustum(n))){M.modelViewMatrix.multiplyMatrices(S.matrixWorldInverse,M.matrixWorld);let V=t.update(M),H=M.material;if(Array.isArray(H)){let J=V.groups;for(let F=0,K=J.length;F<K;F++){let j=J[F],B=H[j.materialIndex];if(B&&B.visible){let q=A(M,B,P,N);M.onBeforeShadow(s,M,x,S,V,q,j),s.renderBufferDirect(S,null,V,q,M,j),M.onAfterShadow(s,M,x,S,V,q,j)}}}else if(H.visible){let J=A(M,H,P,N);M.onBeforeShadow(s,M,x,S,V,J,null),s.renderBufferDirect(S,null,V,J,M,null),M.onAfterShadow(s,M,x,S,V,J,null)}}let D=M.children;for(let V=0,H=D.length;V<H;V++)_(D[V],x,S,P,E,N)}function T(M){M.target.removeEventListener("dispose",T);for(let S in l){let P=l[S],E=M.target.uuid;E in P&&(P[E].dispose(),delete P[E])}}}function PM(s,t){function e(){let L=!1,Z=new re,ft=null,vt=new re(0,0,0,0);return{setMask:function(Mt){ft!==Mt&&!L&&(s.colorMask(Mt,Mt,Mt,Mt),ft=Mt)},setLocked:function(Mt){L=Mt},setClear:function(Mt,Et,Qt,lt,ee){ee===!0&&(Mt*=lt,Et*=lt,Qt*=lt),Z.set(Mt,Et,Qt,lt),vt.equals(Z)===!1&&(s.clearColor(Mt,Et,Qt,lt),vt.copy(Z))},reset:function(){L=!1,ft=null,vt.set(-1,0,0,0)}}}function n(){let L=!1,Z=!1,ft=null,vt=null,Mt=null;return{setReversed:function(Et){if(Z!==Et){let Qt=t.get("EXT_clip_control");Et?Qt.clipControlEXT(Qt.LOWER_LEFT_EXT,Qt.ZERO_TO_ONE_EXT):Qt.clipControlEXT(Qt.LOWER_LEFT_EXT,Qt.NEGATIVE_ONE_TO_ONE_EXT),Z=Et;let lt=Mt;Mt=null,this.setClear(lt)}},getReversed:function(){return Z},setTest:function(Et){Et?mt(s.DEPTH_TEST):Nt(s.DEPTH_TEST)},setMask:function(Et){ft!==Et&&!L&&(s.depthMask(Et),ft=Et)},setFunc:function(Et){if(Z&&(Et=I0[Et]),vt!==Et){switch(Et){case ho:s.depthFunc(s.NEVER);break;case $s:s.depthFunc(s.ALWAYS);break;case uo:s.depthFunc(s.LESS);break;case Ys:s.depthFunc(s.LEQUAL);break;case fo:s.depthFunc(s.EQUAL);break;case po:s.depthFunc(s.GEQUAL);break;case mo:s.depthFunc(s.GREATER);break;case go:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}vt=Et}},setLocked:function(Et){L=Et},setClear:function(Et){Mt!==Et&&(Mt=Et,Z&&(Et=1-Et),s.clearDepth(Et))},reset:function(){L=!1,ft=null,vt=null,Mt=null,Z=!1}}}function i(){let L=!1,Z=null,ft=null,vt=null,Mt=null,Et=null,Qt=null,lt=null,ee=null;return{setTest:function(zt){L||(zt?mt(s.STENCIL_TEST):Nt(s.STENCIL_TEST))},setMask:function(zt){Z!==zt&&!L&&(s.stencilMask(zt),Z=zt)},setFunc:function(zt,_t,ne){(ft!==zt||vt!==_t||Mt!==ne)&&(s.stencilFunc(zt,_t,ne),ft=zt,vt=_t,Mt=ne)},setOp:function(zt,_t,ne){(Et!==zt||Qt!==_t||lt!==ne)&&(s.stencilOp(zt,_t,ne),Et=zt,Qt=_t,lt=ne)},setLocked:function(zt){L=zt},setClear:function(zt){ee!==zt&&(s.clearStencil(zt),ee=zt)},reset:function(){L=!1,Z=null,ft=null,vt=null,Mt=null,Et=null,Qt=null,lt=null,ee=null}}}let r=new e,a=new n,o=new i,c={},l=new WeakMap,h={},f={},u={},d=new WeakMap,p=[],v=null,m=!1,g=null,y=null,A=null,_=null,T=null,M=null,x=null,S=new Bt(0,0,0),P=0,E=!1,N=null,k=null,D=null,V=null,H=null,J=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),F=!1,K=0,j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(K=parseFloat(/^WebGL (\d)/.exec(j)[1]),F=K>=1):j.indexOf("OpenGL ES")!==-1&&(K=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),F=K>=2);let B=null,q={},W=s.getParameter(s.SCISSOR_BOX),rt=s.getParameter(s.VIEWPORT),O=new re().fromArray(W),st=new re().fromArray(rt);function ht(L,Z,ft,vt){let Mt=new Uint8Array(4),Et=s.createTexture();s.bindTexture(L,Et),s.texParameteri(L,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(L,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let Qt=0;Qt<ft;Qt++)L===s.TEXTURE_3D||L===s.TEXTURE_2D_ARRAY?s.texImage3D(Z,0,s.RGBA,1,1,vt,0,s.RGBA,s.UNSIGNED_BYTE,Mt):s.texImage2D(Z+Qt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Mt);return Et}let Lt={};Lt[s.TEXTURE_2D]=ht(s.TEXTURE_2D,s.TEXTURE_2D,1),Lt[s.TEXTURE_CUBE_MAP]=ht(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),Lt[s.TEXTURE_2D_ARRAY]=ht(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),Lt[s.TEXTURE_3D]=ht(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),mt(s.DEPTH_TEST),a.setFunc(Ys),wt(!1),fe(bu),mt(s.CULL_FACE),dt(Cs);function mt(L){h[L]!==!0&&(s.enable(L),h[L]=!0)}function Nt(L){h[L]!==!1&&(s.disable(L),h[L]=!1)}function ue(L,Z){return L===s.FRAMEBUFFER?u[s.DRAW_FRAMEBUFFER]===Z&&u[s.READ_FRAMEBUFFER]===Z?!1:(s.bindFramebuffer(s.FRAMEBUFFER,Z),u[s.DRAW_FRAMEBUFFER]=Z,u[s.READ_FRAMEBUFFER]=Z,!0):u[L]===Z?!1:(s.bindFramebuffer(L,Z),u[L]=Z,!0)}function pt(L){return L===s.FRAMEBUFFER&&(L=s.DRAW_FRAMEBUFFER),u[L]||null}function kt(L,Z){let ft=p,vt=!1;if(L){ft=d.get(Z),ft===void 0&&(ft=[],d.set(Z,ft));let Mt=L.textures;if(ft.length!==Mt.length||ft[0]!==s.COLOR_ATTACHMENT0){for(let Et=0,Qt=Mt.length;Et<Qt;Et++)ft[Et]=s.COLOR_ATTACHMENT0+Et;ft.length=Mt.length,vt=!0}}else ft[0]!==s.BACK&&(ft[0]=s.BACK,vt=!0);vt&&s.drawBuffers(ft)}function Jt(L){return v!==L?(s.useProgram(L),v=L,!0):!1}let et={[Ni]:s.FUNC_ADD,[rd]:s.FUNC_SUBTRACT,[ad]:s.FUNC_REVERSE_SUBTRACT};et[od]=s.MIN,et[ld]=s.MAX;let gt={[Tl]:s.ZERO,[ba]:s.ONE,[cd]:s.SRC_COLOR,[wa]:s.SRC_ALPHA,[pd]:s.SRC_ALPHA_SATURATE,[fd]:s.DST_COLOR,[hd]:s.DST_ALPHA,[El]:s.ONE_MINUS_SRC_COLOR,[Ta]:s.ONE_MINUS_SRC_ALPHA,[dd]:s.ONE_MINUS_DST_COLOR,[ud]:s.ONE_MINUS_DST_ALPHA,[md]:s.CONSTANT_COLOR,[gd]:s.ONE_MINUS_CONSTANT_COLOR,[vd]:s.CONSTANT_ALPHA,[xd]:s.ONE_MINUS_CONSTANT_ALPHA};function dt(L,Z,ft,vt,Mt,Et,Qt,lt,ee,zt){if(L===Cs){m===!0&&(Nt(s.BLEND),m=!1);return}if(m===!1&&(mt(s.BLEND),m=!0),L!==wl){if(L!==g||zt!==E){if((y!==Ni||T!==Ni)&&(s.blendEquation(s.FUNC_ADD),y=Ni,T=Ni),zt)switch(L){case hr:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wu:s.blendFunc(s.ONE,s.ONE);break;case Tu:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Eu:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:$t("WebGLState: Invalid blending: ",L);break}else switch(L){case hr:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case wu:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Tu:$t("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Eu:$t("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:$t("WebGLState: Invalid blending: ",L);break}A=null,_=null,M=null,x=null,S.set(0,0,0),P=0,g=L,E=zt}return}Mt=Mt||Z,Et=Et||ft,Qt=Qt||vt,(Z!==y||Mt!==T)&&(s.blendEquationSeparate(et[Z],et[Mt]),y=Z,T=Mt),(ft!==A||vt!==_||Et!==M||Qt!==x)&&(s.blendFuncSeparate(gt[ft],gt[vt],gt[Et],gt[Qt]),A=ft,_=vt,M=Et,x=Qt),(lt.equals(S)===!1||ee!==P)&&(s.blendColor(lt.r,lt.g,lt.b,ee),S.copy(lt),P=ee),g=L,E=!1}function Ot(L,Z){L.side===Ze?Nt(s.CULL_FACE):mt(s.CULL_FACE);let ft=L.side===Tn;Z&&(ft=!ft),wt(ft),L.blending===hr&&L.transparent===!1?dt(Cs):dt(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),a.setFunc(L.depthFunc),a.setTest(L.depthTest),a.setMask(L.depthWrite),r.setMask(L.colorWrite);let vt=L.stencilWrite;o.setTest(vt),vt&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),U(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?mt(s.SAMPLE_ALPHA_TO_COVERAGE):Nt(s.SAMPLE_ALPHA_TO_COVERAGE)}function wt(L){N!==L&&(L?s.frontFace(s.CW):s.frontFace(s.CCW),N=L)}function fe(L){L!==nd?(mt(s.CULL_FACE),L!==k&&(L===bu?s.cullFace(s.BACK):L===id?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):Nt(s.CULL_FACE),k=L}function Xt(L){L!==D&&(F&&s.lineWidth(L),D=L)}function U(L,Z,ft){L?(mt(s.POLYGON_OFFSET_FILL),(V!==Z||H!==ft)&&(V=Z,H=ft,a.getReversed()&&(Z=-Z,ft=-ft),s.polygonOffset(Z,ft))):Nt(s.POLYGON_OFFSET_FILL)}function X(L){L?mt(s.SCISSOR_TEST):Nt(s.SCISSOR_TEST)}function St(L){L===void 0&&(L=s.TEXTURE0+J-1),B!==L&&(s.activeTexture(L),B=L)}function I(L,Z,ft){ft===void 0&&(B===null?ft=s.TEXTURE0+J-1:ft=B);let vt=q[ft];vt===void 0&&(vt={type:void 0,texture:void 0},q[ft]=vt),(vt.type!==L||vt.texture!==Z)&&(B!==ft&&(s.activeTexture(ft),B=ft),s.bindTexture(L,Z||Lt[L]),vt.type=L,vt.texture=Z)}function Kt(){let L=q[B];L!==void 0&&L.type!==void 0&&(s.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function jt(){try{s.compressedTexImage2D(...arguments)}catch(L){$t("WebGLState:",L)}}function Ht(){try{s.compressedTexImage3D(...arguments)}catch(L){$t("WebGLState:",L)}}function ut(){try{s.texSubImage2D(...arguments)}catch(L){$t("WebGLState:",L)}}function xe(){try{s.texSubImage3D(...arguments)}catch(L){$t("WebGLState:",L)}}function Ft(){try{s.compressedTexSubImage2D(...arguments)}catch(L){$t("WebGLState:",L)}}function Vt(){try{s.compressedTexSubImage3D(...arguments)}catch(L){$t("WebGLState:",L)}}function C(){try{s.texStorage2D(...arguments)}catch(L){$t("WebGLState:",L)}}function b(){try{s.texStorage3D(...arguments)}catch(L){$t("WebGLState:",L)}}function G(){try{s.texImage2D(...arguments)}catch(L){$t("WebGLState:",L)}}function at(){try{s.texImage3D(...arguments)}catch(L){$t("WebGLState:",L)}}function it(L){return f[L]!==void 0?f[L]:s.getParameter(L)}function xt(L,Z){f[L]!==Z&&(s.pixelStorei(L,Z),f[L]=Z)}function At(L){O.equals(L)===!1&&(s.scissor(L.x,L.y,L.z,L.w),O.copy(L))}function tt(L){st.equals(L)===!1&&(s.viewport(L.x,L.y,L.z,L.w),st.copy(L))}function nt(L,Z){let ft=l.get(Z);ft===void 0&&(ft=new WeakMap,l.set(Z,ft));let vt=ft.get(L);vt===void 0&&(vt=s.getUniformBlockIndex(Z,L.name),s.uniformBlockBinding(Z,vt,vt),ft.set(L,vt))}function yt(L,Z,ft){let Mt=l.get(Z).get(L);c[Mt]!==ft&&(s.bindBufferBase(s.UNIFORM_BUFFER,Mt,ft),c[Mt]=ft)}function Pt(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),a.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},f={},B=null,q={},u={},c={},d=new WeakMap,p=[],v=null,m=!1,g=null,y=null,A=null,_=null,T=null,M=null,x=null,S=new Bt(0,0,0),P=0,E=!1,N=null,k=null,D=null,V=null,H=null,O.set(0,0,s.canvas.width,s.canvas.height),st.set(0,0,s.canvas.width,s.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:mt,disable:Nt,bindFramebuffer:ue,getBoundFramebuffer:pt,drawBuffers:kt,useProgram:Jt,setBlending:dt,setMaterial:Ot,setFlipSided:wt,setCullFace:fe,setLineWidth:Xt,setPolygonOffset:U,setScissorTest:X,activeTexture:St,bindTexture:I,unbindTexture:Kt,compressedTexImage2D:jt,compressedTexImage3D:Ht,texImage2D:G,texImage3D:at,pixelStorei:xt,getParameter:it,updateUBOMapping:nt,uniformBlockBinding:yt,texStorage2D:C,texStorage3D:b,texSubImage2D:ut,texSubImage3D:xe,compressedTexSubImage2D:Ft,compressedTexSubImage3D:Vt,scissor:At,viewport:tt,reset:Pt}}function IM(s,t,e,n,i,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new ct,h=new WeakMap,f=new Set,u,d=new WeakMap,p=new Set,v=new FinalizationRegistry(C=>p.delete(C)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(C,b){return m?new OffscreenCanvas(C,b):Xr("canvas")}function y(C,b,G){let at=1,it=Vt(C);if((it.width>G||it.height>G)&&(at=G/Math.max(it.width,it.height)),at<1)if(typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&C instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&C instanceof ImageBitmap||typeof VideoFrame<"u"&&C instanceof VideoFrame){let xt=Math.floor(at*it.width),At=Math.floor(at*it.height);u===void 0&&(u=g(xt,At));let tt=b?g(xt,At):u;return tt.width=xt,tt.height=At,tt.getContext("2d").drawImage(C,0,0,xt,At),It("WebGLRenderer: Texture has been resized from ("+it.width+"x"+it.height+") to ("+xt+"x"+At+")."),tt}else return"data"in C&&It("WebGLRenderer: Image in DataTexture is too big ("+it.width+"x"+it.height+")."),C;return C}function A(C){return C.type===ln&&(t.has("OES_texture_float_linear")===!1||t.has("EXT_color_buffer_float")===!1)?!1:C.generateMipmaps}function _(C){s.generateMipmap(C)}function T(C){return C.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:C.isWebGL3DRenderTarget?s.TEXTURE_3D:C.isWebGLArrayRenderTarget||C.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function M(C,b,G,at,it,xt=!1){if(C!==null){if(s[C]!==void 0)return s[C];It("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+C+"'")}let At;at&&(At=t.get("EXT_texture_norm16"),At||It("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let tt=b;if(b===s.RED&&(G===s.FLOAT&&(tt=s.R32F),G===s.HALF_FLOAT&&(tt=s.R16F),G===s.UNSIGNED_BYTE&&(tt=s.R8),G===s.UNSIGNED_SHORT&&At&&(tt=At.R16_EXT),G===s.SHORT&&At&&(tt=At.R16_SNORM_EXT)),b===s.RED_INTEGER&&(G===s.UNSIGNED_BYTE&&(tt=s.R8UI),G===s.UNSIGNED_SHORT&&(tt=s.R16UI),G===s.UNSIGNED_INT&&(tt=s.R32UI),G===s.BYTE&&(tt=s.R8I),G===s.SHORT&&(tt=s.R16I),G===s.INT&&(tt=s.R32I)),b===s.RG&&(G===s.FLOAT&&(tt=s.RG32F),G===s.HALF_FLOAT&&(tt=s.RG16F),G===s.UNSIGNED_BYTE&&(tt=s.RG8),G===s.UNSIGNED_SHORT&&At&&(tt=At.RG16_EXT),G===s.SHORT&&At&&(tt=At.RG16_SNORM_EXT)),b===s.RG_INTEGER&&(G===s.UNSIGNED_BYTE&&(tt=s.RG8UI),G===s.UNSIGNED_SHORT&&(tt=s.RG16UI),G===s.UNSIGNED_INT&&(tt=s.RG32UI),G===s.BYTE&&(tt=s.RG8I),G===s.SHORT&&(tt=s.RG16I),G===s.INT&&(tt=s.RG32I)),b===s.RGB_INTEGER&&(G===s.UNSIGNED_BYTE&&(tt=s.RGB8UI),G===s.UNSIGNED_SHORT&&(tt=s.RGB16UI),G===s.UNSIGNED_INT&&(tt=s.RGB32UI),G===s.BYTE&&(tt=s.RGB8I),G===s.SHORT&&(tt=s.RGB16I),G===s.INT&&(tt=s.RGB32I)),b===s.RGBA_INTEGER&&(G===s.UNSIGNED_BYTE&&(tt=s.RGBA8UI),G===s.UNSIGNED_SHORT&&(tt=s.RGBA16UI),G===s.UNSIGNED_INT&&(tt=s.RGBA32UI),G===s.BYTE&&(tt=s.RGBA8I),G===s.SHORT&&(tt=s.RGBA16I),G===s.INT&&(tt=s.RGBA32I)),b===s.RGB&&(G===s.UNSIGNED_SHORT&&At&&(tt=At.RGB16_EXT),G===s.SHORT&&At&&(tt=At.RGB16_SNORM_EXT),G===s.UNSIGNED_INT_5_9_9_9_REV&&(tt=s.RGB9_E5),G===s.UNSIGNED_INT_10F_11F_11F_REV&&(tt=s.R11F_G11F_B10F)),b===s.RGBA){let nt=xt?qr:ye.getTransfer(it);G===s.FLOAT&&(tt=s.RGBA32F),G===s.HALF_FLOAT&&(tt=s.RGBA16F),G===s.UNSIGNED_BYTE&&(tt=nt===Ce?s.SRGB8_ALPHA8:s.RGBA8),G===s.UNSIGNED_SHORT&&At&&(tt=At.RGBA16_EXT),G===s.SHORT&&At&&(tt=At.RGBA16_SNORM_EXT),G===s.UNSIGNED_SHORT_4_4_4_4&&(tt=s.RGBA4),G===s.UNSIGNED_SHORT_5_5_5_1&&(tt=s.RGB5_A1)}return(tt===s.R16F||tt===s.R32F||tt===s.RG16F||tt===s.RG32F||tt===s.RGBA16F||tt===s.RGBA32F)&&t.get("EXT_color_buffer_float"),tt}function x(C,b){let G;return C?b===null||b===Un||b===Rs?G=s.DEPTH24_STENCIL8:b===ln?G=s.DEPTH32F_STENCIL8:b===dr&&(G=s.DEPTH24_STENCIL8,It("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):b===null||b===Un||b===Rs?G=s.DEPTH_COMPONENT24:b===ln?G=s.DEPTH_COMPONENT32F:b===dr&&(G=s.DEPTH_COMPONENT16),G}function S(C,b){return A(C)===!0||C.isFramebufferTexture&&C.minFilter!==Re&&C.minFilter!==Ae?Math.log2(Math.max(b.width,b.height))+1:C.mipmaps.length>0?C.mipmaps.length:C.isCompressedTexture&&Array.isArray(C.image)?b.mipmaps.length:1}function P(C){let b=new WeakRef(C);n.get(C).__ref=b,p.add(b),v.register(C,b,b)}function E(C){let b=n.get(C).__ref;b!==void 0&&(p.delete(b),v.unregister(b))}function N(C){D(C.target)}function k(C){V(C.target)}function D(C){C.removeEventListener("dispose",N),E(C),J(C),C.isVideoTexture&&h.delete(C),C.isHTMLTexture&&f.delete(C)}function V(C){C.removeEventListener("dispose",k),E(C),K(C)}function H(){for(let C of p){let b=C.deref();b!==void 0&&(b.isRenderTarget===!0?V(b):D(b))}p.clear(),f.clear()}function J(C){let b=n.get(C);if(b.__webglInit===void 0)return;let G=C.source,at=d.get(G);if(at){let it=at[b.__cacheKey];it.usedTimes--,it.usedTimes===0&&F(C),Object.keys(at).length===0&&d.delete(G)}n.remove(C)}function F(C){let b=n.get(C);s.deleteTexture(b.__webglTexture);let G=C.source,at=d.get(G);delete at[b.__cacheKey],a.memory.textures--}function K(C){let b=n.get(C);b.__depthDisposeCallback&&b.__depthDisposeCallback();let G=C.depthTexture;if(G&&G.renderTarget===C&&D(G),C.isWebGLCubeRenderTarget)for(let it=0;it<6;it++){if(Array.isArray(b.__webglFramebuffer[it]))for(let xt=0;xt<b.__webglFramebuffer[it].length;xt++)s.deleteFramebuffer(b.__webglFramebuffer[it][xt]);else s.deleteFramebuffer(b.__webglFramebuffer[it]);b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer[it])}else{if(Array.isArray(b.__webglFramebuffer))for(let it=0;it<b.__webglFramebuffer.length;it++)s.deleteFramebuffer(b.__webglFramebuffer[it]);else s.deleteFramebuffer(b.__webglFramebuffer);if(b.__webglDepthbuffer&&s.deleteRenderbuffer(b.__webglDepthbuffer),b.__webglMultisampledFramebuffer&&s.deleteFramebuffer(b.__webglMultisampledFramebuffer),b.__webglColorRenderbuffer)for(let it=0;it<b.__webglColorRenderbuffer.length;it++)b.__webglColorRenderbuffer[it]&&s.deleteRenderbuffer(b.__webglColorRenderbuffer[it]);b.__webglDepthRenderbuffer&&s.deleteRenderbuffer(b.__webglDepthRenderbuffer)}let at=C.textures;for(let it=0,xt=at.length;it<xt;it++){let At=n.get(at[it]);At.__webglTexture&&(s.deleteTexture(At.__webglTexture),a.memory.textures--),n.remove(at[it])}n.remove(C)}let j=0;function B(){j=0}function q(){return j}function W(C){j=C}function rt(){let C=j;return C>=i.maxTextures&&It("WebGLTextures: Trying to use "+(C+1)+" texture units while this GPU supports only "+i.maxTextures),j+=1,C}function O(C){let b=[];return b.push(C.wrapS),b.push(C.wrapT),b.push(C.wrapR||0),b.push(C.magFilter),b.push(C.minFilter),b.push(C.anisotropy),b.push(C.internalFormat),b.push(C.format),b.push(C.type),b.push(C.generateMipmaps),b.push(C.mipmapsAutoUpdate),b.push(C.premultiplyAlpha),b.push(C.flipY),b.push(C.unpackAlignment),b.push(C.colorSpace),b.join()}function st(C,b){let G=n.get(C);if(C.isVideoTexture&&xe(C),C.isRenderTargetTexture===!1&&C.isExternalTexture!==!0&&C.version>0&&G.__version!==C.version){let at=C.image;if(at===null)It("WebGLRenderer: Texture marked for update but no image data found.");else if(at.complete===!1)It("WebGLRenderer: Texture marked for update but image is incomplete");else{dt(G,C,b);return}}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D,G.__webglTexture,s.TEXTURE0+b)}function ht(C,b){let G=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){dt(G,C,b);return}else C.isExternalTexture&&(G.__webglTexture=C.sourceTexture?C.sourceTexture:null);e.bindTexture(s.TEXTURE_2D_ARRAY,G.__webglTexture,s.TEXTURE0+b)}function Lt(C,b){let G=n.get(C);if(C.isRenderTargetTexture===!1&&C.version>0&&G.__version!==C.version){dt(G,C,b);return}e.bindTexture(s.TEXTURE_3D,G.__webglTexture,s.TEXTURE0+b)}function mt(C,b){let G=n.get(C);if(C.version>0&&G.__version!==C.version){Ot(G,C,b);return}e.bindTexture(s.TEXTURE_CUBE_MAP,G.__webglTexture,s.TEXTURE0+b)}let Nt={[Xi]:s.REPEAT,[Dn]:s.CLAMP_TO_EDGE,[Hr]:s.MIRRORED_REPEAT},ue={[Re]:s.NEAREST,[Ca]:s.NEAREST_MIPMAP_NEAREST,[Rl]:s.NEAREST_MIPMAP_LINEAR,[Ae]:s.LINEAR,[Fu]:s.LINEAR_MIPMAP_NEAREST,[Yn]:s.LINEAR_MIPMAP_LINEAR},pt={[Cd]:s.NEVER,[ju]:s.ALWAYS,[Rd]:s.LESS,[Ua]:s.LEQUAL,[Pd]:s.EQUAL,[Hu]:s.GEQUAL,[Id]:s.GREATER,[Ld]:s.NOTEQUAL};function kt(C,b){let G=b.magFilter,at=b.minFilter;if(b.type===ln&&b.format!==pi&&b.format!==xi&&t.has("OES_texture_float_linear")===!1&&((G!==Re||at!==Re&&at!==Ca)&&mn("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering."),G=Re,at=at!==Re&&at!==Ae&&b.mipmaps.length>0?Ca:Re),s.texParameteri(C,s.TEXTURE_WRAP_S,Nt[b.wrapS]),s.texParameteri(C,s.TEXTURE_WRAP_T,Nt[b.wrapT]),(C===s.TEXTURE_3D||C===s.TEXTURE_2D_ARRAY)&&s.texParameteri(C,s.TEXTURE_WRAP_R,Nt[b.wrapR]),s.texParameteri(C,s.TEXTURE_MAG_FILTER,ue[G]),s.texParameteri(C,s.TEXTURE_MIN_FILTER,ue[at]),b.compareFunction&&(s.texParameteri(C,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(C,s.TEXTURE_COMPARE_FUNC,pt[b.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(b.magFilter===Re||b.minFilter!==Rl&&b.minFilter!==Yn||b.type===ln&&t.has("OES_texture_float_linear")===!1)return;if(b.anisotropy>1||n.get(b).__currentAnisotropy){let it=t.get("EXT_texture_filter_anisotropic");s.texParameterf(C,it.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(b.anisotropy,i.getMaxAnisotropy())),n.get(b).__currentAnisotropy=b.anisotropy}}}function Jt(C,b){let G=!1;C.__webglInit===void 0&&(C.__webglInit=!0,b.addEventListener("dispose",N),P(b));let at=b.source,it=d.get(at);it===void 0&&(it={},d.set(at,it));let xt=O(b);if(xt!==C.__cacheKey){it[xt]===void 0&&(it[xt]={texture:s.createTexture(),usedTimes:0},a.memory.textures++,G=!0),it[xt].usedTimes++;let At=it[C.__cacheKey];At!==void 0&&(it[C.__cacheKey].usedTimes--,At.usedTimes===0&&F(b)),C.__cacheKey=xt,C.__webglTexture=it[xt].texture}return G}function et(C,b,G){return Math.floor(Math.floor(C/G)/b)}function gt(C,b,G,at){let xt=C.updateRanges;if(xt.length===0)e.texSubImage2D(s.TEXTURE_2D,0,0,0,b.width,b.height,G,at,b.data);else{xt.sort((Pt,L)=>Pt.start-L.start);let At=0;for(let Pt=1;Pt<xt.length;Pt++){let L=xt[At],Z=xt[Pt],ft=L.start+L.count,vt=et(Z.start,b.width,4),Mt=et(L.start,b.width,4);Z.start<=ft+1&&vt===Mt&&et(Z.start+Z.count-1,b.width,4)===vt?L.count=Math.max(L.count,Z.start+Z.count-L.start):(++At,xt[At]=Z)}xt.length=At+1;let tt=e.getParameter(s.UNPACK_ROW_LENGTH),nt=e.getParameter(s.UNPACK_SKIP_PIXELS),yt=e.getParameter(s.UNPACK_SKIP_ROWS);e.pixelStorei(s.UNPACK_ROW_LENGTH,b.width);for(let Pt=0,L=xt.length;Pt<L;Pt++){let Z=xt[Pt],ft=Math.floor(Z.start/4),vt=Math.ceil(Z.count/4),Mt=ft%b.width,Et=Math.floor(ft/b.width),Qt=vt,lt=1;e.pixelStorei(s.UNPACK_SKIP_PIXELS,Mt),e.pixelStorei(s.UNPACK_SKIP_ROWS,Et),e.texSubImage2D(s.TEXTURE_2D,0,Mt,Et,Qt,lt,G,at,b.data)}C.clearUpdateRanges(),e.pixelStorei(s.UNPACK_ROW_LENGTH,tt),e.pixelStorei(s.UNPACK_SKIP_PIXELS,nt),e.pixelStorei(s.UNPACK_SKIP_ROWS,yt)}}function dt(C,b,G){let at=s.TEXTURE_2D;(b.isDataArrayTexture||b.isCompressedArrayTexture)&&(at=s.TEXTURE_2D_ARRAY),b.isData3DTexture&&(at=s.TEXTURE_3D);let it=Jt(C,b),xt=b.source;e.bindTexture(at,C.__webglTexture,s.TEXTURE0+G);let At=n.get(xt);if(xt.version!==At.__version||it===!0){if(e.activeTexture(s.TEXTURE0+G),(typeof ImageBitmap<"u"&&b.image instanceof ImageBitmap)===!1){let lt=ye.getPrimaries(ye.workingColorSpace),ee=b.colorSpace===Ui?null:ye.getPrimaries(b.colorSpace),zt=b.colorSpace===Ui||lt===ee?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,zt)}e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment);let nt=y(b.image,!1,i.maxTextureSize);nt=Ft(b,nt);let yt=r.convert(b.format,b.colorSpace),Pt=r.convert(b.type),L=M(b.internalFormat,yt,Pt,b.normalized,b.colorSpace,b.isVideoTexture);kt(at,b);let Z,ft=b.mipmaps,vt=b.isVideoTexture!==!0,Mt=At.__version===void 0||it===!0,Et=xt.dataReady,Qt=S(b,nt);if(b.isDepthTexture)L=x(b.format===xi,b.type),Mt&&(vt?e.texStorage2D(s.TEXTURE_2D,1,L,nt.width,nt.height):e.texImage2D(s.TEXTURE_2D,0,L,nt.width,nt.height,0,yt,Pt,null));else if(b.isDataTexture)if(ft.length>0){vt&&Mt&&e.texStorage2D(s.TEXTURE_2D,Qt,L,ft[0].width,ft[0].height);for(let lt=0,ee=ft.length;lt<ee;lt++)Z=ft[lt],vt?Et&&e.texSubImage2D(s.TEXTURE_2D,lt,0,0,Z.width,Z.height,yt,Pt,Z.data):e.texImage2D(s.TEXTURE_2D,lt,L,Z.width,Z.height,0,yt,Pt,Z.data);b.generateMipmaps=!1}else vt?(Mt&&e.texStorage2D(s.TEXTURE_2D,Qt,L,nt.width,nt.height),Et&&gt(b,nt,yt,Pt)):e.texImage2D(s.TEXTURE_2D,0,L,nt.width,nt.height,0,yt,Pt,nt.data);else if(b.isCompressedTexture)if(b.isCompressedArrayTexture){vt&&Mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Qt,L,ft[0].width,ft[0].height,nt.depth);for(let lt=0,ee=ft.length;lt<ee;lt++)if(Z=ft[lt],b.format!==je)if(yt!==null)if(vt){if(Et)if(b.layerUpdates.size>0){let zt=qu(Z.width,Z.height,b.format,b.type);for(let _t of b.layerUpdates){let ne=Z.data.subarray(_t*zt/Z.data.BYTES_PER_ELEMENT,(_t+1)*zt/Z.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,lt,0,0,_t,Z.width,Z.height,1,yt,ne)}}else e.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,lt,0,0,0,Z.width,Z.height,nt.depth,yt,Z.data)}else e.compressedTexImage3D(s.TEXTURE_2D_ARRAY,lt,L,Z.width,Z.height,nt.depth,0,Z.data,0,0);else It("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else vt?Et&&e.texSubImage3D(s.TEXTURE_2D_ARRAY,lt,0,0,0,Z.width,Z.height,nt.depth,yt,Pt,Z.data):e.texImage3D(s.TEXTURE_2D_ARRAY,lt,L,Z.width,Z.height,nt.depth,0,yt,Pt,Z.data);b.layerUpdates.size>0&&b.clearLayerUpdates()}else{vt&&Mt&&e.texStorage2D(s.TEXTURE_2D,Qt,L,ft[0].width,ft[0].height);for(let lt=0,ee=ft.length;lt<ee;lt++)Z=ft[lt],b.format!==je?yt!==null?vt?Et&&e.compressedTexSubImage2D(s.TEXTURE_2D,lt,0,0,Z.width,Z.height,yt,Z.data):e.compressedTexImage2D(s.TEXTURE_2D,lt,L,Z.width,Z.height,0,Z.data):It("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):vt?Et&&e.texSubImage2D(s.TEXTURE_2D,lt,0,0,Z.width,Z.height,yt,Pt,Z.data):e.texImage2D(s.TEXTURE_2D,lt,L,Z.width,Z.height,0,yt,Pt,Z.data)}else if(b.isDataArrayTexture)if(vt){if(Mt&&e.texStorage3D(s.TEXTURE_2D_ARRAY,Qt,L,nt.width,nt.height,nt.depth),Et)if(b.layerUpdates.size>0){let lt=qu(nt.width,nt.height,b.format,b.type);for(let ee of b.layerUpdates){let zt=nt.data.subarray(ee*lt/nt.data.BYTES_PER_ELEMENT,(ee+1)*lt/nt.data.BYTES_PER_ELEMENT);e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,ee,nt.width,nt.height,1,yt,Pt,zt)}b.clearLayerUpdates()}else e.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,nt.width,nt.height,nt.depth,yt,Pt,nt.data)}else e.texImage3D(s.TEXTURE_2D_ARRAY,0,L,nt.width,nt.height,nt.depth,0,yt,Pt,nt.data);else if(b.isData3DTexture)vt?(Mt&&e.texStorage3D(s.TEXTURE_3D,Qt,L,nt.width,nt.height,nt.depth),Et&&e.texSubImage3D(s.TEXTURE_3D,0,0,0,0,nt.width,nt.height,nt.depth,yt,Pt,nt.data)):e.texImage3D(s.TEXTURE_3D,0,L,nt.width,nt.height,nt.depth,0,yt,Pt,nt.data);else if(b.isFramebufferTexture){if(Mt)if(vt)e.texStorage2D(s.TEXTURE_2D,Qt,L,nt.width,nt.height);else{let lt=nt.width,ee=nt.height;for(let zt=0;zt<Qt;zt++)e.texImage2D(s.TEXTURE_2D,zt,L,lt,ee,0,yt,Pt,null),lt>>=1,ee>>=1}}else if(b.isHTMLTexture){if(typeof s.texElementSubImage2D=="function"){let lt=s.canvas;if(lt.getAttribute("content")!=="drawable"&&lt.setAttribute("content","drawable"),nt.hasAttribute("drawable")||nt.setAttribute("drawable",""),nt.parentNode!==lt){lt.appendChild(nt),f.add(b),lt.onpaint=ne=>{let Le=ne.changedElements;for(let pn of f)Le.includes(pn.image)&&(pn.needsUpdate=!0)},lt.requestPaint();return}let ee;try{ee=lt.getElementImageDefaultSize(nt)}catch(ne){if(ne.name!=="InvalidStateError")throw ne;lt.requestPaint();return}let zt=Math.ceil(ee.width),_t=Math.ceil(ee.height);if(zt===0||_t===0)return;(Mt||C.__width!==zt||C.__height!==_t)&&(e.texImage2D(s.TEXTURE_2D,0,s.RGBA8,zt,_t,0,s.RGBA,s.UNSIGNED_BYTE,null),C.__width=zt,C.__height=_t),s.texElementSubImage2D(s.TEXTURE_2D,0,0,0,nt,{width:zt,height:_t}),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ft.length>0){if(vt&&Mt){let lt=Vt(ft[0]);e.texStorage2D(s.TEXTURE_2D,Qt,L,lt.width,lt.height)}for(let lt=0,ee=ft.length;lt<ee;lt++)Z=ft[lt],vt?Et&&e.texSubImage2D(s.TEXTURE_2D,lt,0,0,yt,Pt,Z):e.texImage2D(s.TEXTURE_2D,lt,L,yt,Pt,Z);b.generateMipmaps=!1}else if(vt){if(Mt){let lt=Vt(nt);e.texStorage2D(s.TEXTURE_2D,Qt,L,lt.width,lt.height)}Et&&e.texSubImage2D(s.TEXTURE_2D,0,0,0,yt,Pt,nt)}else e.texImage2D(s.TEXTURE_2D,0,L,yt,Pt,nt);A(b)&&b.mipmapsAutoUpdate===!0&&_(at),At.__version=xt.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function Ot(C,b,G){if(b.image.length!==6)return;let at=Jt(C,b),it=b.source;e.bindTexture(s.TEXTURE_CUBE_MAP,C.__webglTexture,s.TEXTURE0+G);let xt=n.get(it);if(it.version!==xt.__version||at===!0){e.activeTexture(s.TEXTURE0+G);let At=ye.getPrimaries(ye.workingColorSpace),tt=b.colorSpace===Ui?null:ye.getPrimaries(b.colorSpace),nt=b.colorSpace===Ui||At===tt?s.NONE:s.BROWSER_DEFAULT_WEBGL;e.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,b.flipY),e.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,b.premultiplyAlpha),e.pixelStorei(s.UNPACK_ALIGNMENT,b.unpackAlignment),e.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,nt);let yt=b.isCompressedTexture||b.image[0].isCompressedTexture,Pt=b.image[0]&&b.image[0].isDataTexture,L=[];for(let _t=0;_t<6;_t++)!yt&&!Pt?L[_t]=y(b.image[_t],!0,i.maxCubemapSize):L[_t]=Pt?b.image[_t].image:b.image[_t],L[_t]=Ft(b,L[_t]);let Z=L[0],ft=r.convert(b.format,b.colorSpace),vt=r.convert(b.type),Mt=M(b.internalFormat,ft,vt,b.normalized,b.colorSpace),Et=b.isVideoTexture!==!0,Qt=xt.__version===void 0||at===!0,lt=it.dataReady,ee=S(b,Z);kt(s.TEXTURE_CUBE_MAP,b);let zt;if(b.isDepthTexture){if(Mt=x(b.format===xi,b.type),Qt)if(Et)e.texStorage2D(s.TEXTURE_CUBE_MAP,1,Mt,Z.width,Z.height);else for(let _t=0;_t<6;_t++)e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,Mt,Z.width,Z.height,0,ft,vt,null)}else if(yt){Et&&Qt&&e.texStorage2D(s.TEXTURE_CUBE_MAP,ee,Mt,Z.width,Z.height);for(let _t=0;_t<6;_t++){zt=L[_t].mipmaps;for(let ne=0;ne<zt.length;ne++){let Le=zt[ne];b.format!==je?ft!==null?Et?lt&&e.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne,0,0,Le.width,Le.height,ft,Le.data):e.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne,Mt,Le.width,Le.height,0,Le.data):It("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Et?lt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne,0,0,Le.width,Le.height,ft,vt,Le.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne,Mt,Le.width,Le.height,0,ft,vt,Le.data)}}}else{if(zt=b.mipmaps,Et&&Qt){zt.length>0&&ee++;let _t=Vt(L[0]);e.texStorage2D(s.TEXTURE_CUBE_MAP,ee,Mt,_t.width,_t.height)}for(let _t=0;_t<6;_t++)if(Pt){Et?lt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,L[_t].width,L[_t].height,ft,vt,L[_t].data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,Mt,L[_t].width,L[_t].height,0,ft,vt,L[_t].data);for(let ne=0;ne<zt.length;ne++){let pn=zt[ne].image[_t].image;Et?lt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne+1,0,0,pn.width,pn.height,ft,vt,pn.data):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne+1,Mt,pn.width,pn.height,0,ft,vt,pn.data)}}else{Et?lt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,0,0,ft,vt,L[_t]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0,Mt,ft,vt,L[_t]);for(let ne=0;ne<zt.length;ne++){let Le=zt[ne];Et?lt&&e.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne+1,0,0,ft,vt,Le.image[_t]):e.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+_t,ne+1,Mt,ft,vt,Le.image[_t])}}}A(b)&&b.mipmapsAutoUpdate===!0&&_(s.TEXTURE_CUBE_MAP),xt.__version=it.version,b.onUpdate&&b.onUpdate(b)}C.__version=b.version}function wt(C,b,G,at,it,xt){let At=r.convert(G.format,G.colorSpace),tt=r.convert(G.type),nt=M(G.internalFormat,At,tt,G.normalized,G.colorSpace),yt=n.get(b),Pt=n.get(G);if(Pt.__renderTarget=b,!yt.__hasExternalTextures){let L=Math.max(1,b.width>>xt),Z=Math.max(1,b.height>>xt);it===s.TEXTURE_3D||it===s.TEXTURE_2D_ARRAY?e.texImage3D(it,xt,nt,L,Z,b.depth,0,At,tt,null):e.texImage2D(it,xt,nt,L,Z,0,At,tt,null)}e.bindFramebuffer(s.FRAMEBUFFER,C),ut(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,at,it,Pt.__webglTexture,0,Ht(b)):(it===s.TEXTURE_2D||it>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&it<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,at,it,Pt.__webglTexture,xt),e.bindFramebuffer(s.FRAMEBUFFER,null)}function fe(C,b,G){if(s.bindRenderbuffer(s.RENDERBUFFER,C),b.depthBuffer){let at=b.depthTexture,it=at&&at.isDepthTexture?at.type:null,xt=x(b.stencilBuffer,it),At=b.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;ut(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ht(b),xt,b.width,b.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ht(b),xt,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,xt,b.width,b.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,At,s.RENDERBUFFER,C)}else{let at=b.textures;for(let it=0;it<at.length;it++){let xt=at[it],At=r.convert(xt.format,xt.colorSpace),tt=r.convert(xt.type),nt=M(xt.internalFormat,At,tt,xt.normalized,xt.colorSpace);ut(b)?o.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Ht(b),nt,b.width,b.height):G?s.renderbufferStorageMultisample(s.RENDERBUFFER,Ht(b),nt,b.width,b.height):s.renderbufferStorage(s.RENDERBUFFER,nt,b.width,b.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function Xt(C,b,G){let at=b.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(s.FRAMEBUFFER,C),!(b.depthTexture&&b.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let it=n.get(b.depthTexture);it.__renderTarget=b;let xt=at?b.depthTexture.image[0]:b.depthTexture.image;(!it.__webglTexture||xt.width!==b.width||xt.height!==b.height)&&(xt.width=b.width,xt.height=b.height,b.depthTexture.needsUpdate=!0),at?mt(b.depthTexture,0):st(b.depthTexture,0);let At=it.__webglTexture,tt=Ht(b),nt=at?s.TEXTURE_CUBE_MAP_POSITIVE_X+G:s.TEXTURE_2D,yt=b.depthTexture.format===xi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(b.depthTexture.format===pi)ut(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,yt,nt,At,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,yt,nt,At,0);else if(b.depthTexture.format===xi)ut(b)?o.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,yt,nt,At,0,tt):s.framebufferTexture2D(s.FRAMEBUFFER,yt,nt,At,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function U(C){let b=n.get(C),G=C.isWebGLCubeRenderTarget===!0;if(b.__boundDepthTexture!==C.depthTexture){let at=C.depthTexture;if(b.__depthDisposeCallback&&b.__depthDisposeCallback(),at){let it=()=>{delete b.__boundDepthTexture,delete b.__depthDisposeCallback,at.removeEventListener("dispose",it)};at.addEventListener("dispose",it),b.__depthDisposeCallback=it}b.__boundDepthTexture=at}if(C.depthTexture&&!b.__autoAllocateDepthBuffer)if(G)for(let at=0;at<6;at++)Xt(b.__webglFramebuffer[at],C,at);else C.texture.mipmaps.length>0?Xt(b.__webglFramebuffer[0],C,0):Xt(b.__webglFramebuffer,C,0);else if(G){b.__webglDepthbuffer=[];for(let at=0;at<6;at++)if(e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[at]),b.__webglDepthbuffer[at]===void 0)b.__webglDepthbuffer[at]=s.createRenderbuffer(),fe(b.__webglDepthbuffer[at],C,!1);else{let it=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,xt=b.__webglDepthbuffer[at];s.bindRenderbuffer(s.RENDERBUFFER,xt),s.framebufferRenderbuffer(s.FRAMEBUFFER,it,s.RENDERBUFFER,xt)}}else if(C.texture.mipmaps.length>0?e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer[0]):e.bindFramebuffer(s.FRAMEBUFFER,b.__webglFramebuffer),b.__webglDepthbuffer===void 0)b.__webglDepthbuffer=s.createRenderbuffer(),fe(b.__webglDepthbuffer,C,!1);else{let it=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,xt=b.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,xt),s.framebufferRenderbuffer(s.FRAMEBUFFER,it,s.RENDERBUFFER,xt)}e.bindFramebuffer(s.FRAMEBUFFER,null)}function X(C,b,G){let at=n.get(C);b!==void 0&&wt(at.__webglFramebuffer,C,C.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),G!==void 0&&U(C)}function St(C){let b=C.texture,G=n.get(C),at=n.get(b);C.addEventListener("dispose",k),P(C);let it=C.textures,xt=C.isWebGLCubeRenderTarget===!0,At=it.length>1;if(At||(at.__webglTexture===void 0&&(at.__webglTexture=s.createTexture()),at.__version=b.version,a.memory.textures++),xt){G.__webglFramebuffer=[];for(let tt=0;tt<6;tt++)if(b.mipmaps.length>0){G.__webglFramebuffer[tt]=[];for(let nt=0;nt<b.mipmaps.length;nt++)G.__webglFramebuffer[tt][nt]=s.createFramebuffer()}else G.__webglFramebuffer[tt]=s.createFramebuffer()}else{if(b.mipmaps.length>0){G.__webglFramebuffer=[];for(let tt=0;tt<b.mipmaps.length;tt++)G.__webglFramebuffer[tt]=s.createFramebuffer()}else G.__webglFramebuffer=s.createFramebuffer();if(At)for(let tt=0,nt=it.length;tt<nt;tt++){let yt=n.get(it[tt]);yt.__webglTexture===void 0&&(yt.__webglTexture=s.createTexture(),a.memory.textures++)}if(C.samples>0&&ut(C)===!1){G.__webglMultisampledFramebuffer=s.createFramebuffer(),G.__webglColorRenderbuffer=[],e.bindFramebuffer(s.FRAMEBUFFER,G.__webglMultisampledFramebuffer);for(let tt=0;tt<it.length;tt++){let nt=it[tt];G.__webglColorRenderbuffer[tt]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,G.__webglColorRenderbuffer[tt]);let yt=r.convert(nt.format,nt.colorSpace),Pt=r.convert(nt.type),L=M(nt.internalFormat,yt,Pt,nt.normalized,nt.colorSpace,C.isXRRenderTarget===!0),Z=Ht(C);s.renderbufferStorageMultisample(s.RENDERBUFFER,Z,L,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+tt,s.RENDERBUFFER,G.__webglColorRenderbuffer[tt])}s.bindRenderbuffer(s.RENDERBUFFER,null),C.depthBuffer&&(G.__webglDepthRenderbuffer=s.createRenderbuffer(),fe(G.__webglDepthRenderbuffer,C,!0)),e.bindFramebuffer(s.FRAMEBUFFER,null)}}if(xt){e.bindTexture(s.TEXTURE_CUBE_MAP,at.__webglTexture),kt(s.TEXTURE_CUBE_MAP,b);for(let tt=0;tt<6;tt++)if(b.mipmaps.length>0)for(let nt=0;nt<b.mipmaps.length;nt++)wt(G.__webglFramebuffer[tt][nt],C,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,nt);else wt(G.__webglFramebuffer[tt],C,b,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0);A(b)?_(s.TEXTURE_CUBE_MAP):b.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}else if(At){for(let tt=0,nt=it.length;tt<nt;tt++){let yt=it[tt],Pt=n.get(yt),L=s.TEXTURE_2D;(C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(L=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(L,Pt.__webglTexture),kt(L,yt),wt(G.__webglFramebuffer,C,yt,s.COLOR_ATTACHMENT0+tt,L,0),A(yt)&&_(L)}e.unbindTexture()}else{let tt=s.TEXTURE_2D;if((C.isWebGL3DRenderTarget||C.isWebGLArrayRenderTarget)&&(tt=C.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),e.bindTexture(tt,at.__webglTexture),kt(tt,b),b.mipmaps.length>0)for(let nt=0;nt<b.mipmaps.length;nt++)wt(G.__webglFramebuffer[nt],C,b,s.COLOR_ATTACHMENT0,tt,nt);else wt(G.__webglFramebuffer,C,b,s.COLOR_ATTACHMENT0,tt,0);A(b)?_(tt):b.mipmaps.length>0&&s.texParameteri(tt,s.TEXTURE_MAX_LEVEL,b.mipmaps.length-1),e.unbindTexture()}C.depthBuffer&&U(C)}function I(C){let b=C.textures;for(let G=0,at=b.length;G<at;G++){let it=b[G];if(A(it)&&it.mipmapsAutoUpdate===!0){let xt=T(C),At=n.get(it).__webglTexture;e.bindTexture(xt,At),_(xt),e.unbindTexture()}}}let Kt=[];function jt(C){if(C.samples>0){if(ut(C)===!1){let b=C.textures,G=C.width,at=C.height,it=s.COLOR_BUFFER_BIT,xt=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,At=n.get(C),tt=b.length>1;if(tt)for(let yt=0;yt<b.length;yt++)e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.RENDERBUFFER,null),e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.TEXTURE_2D,null,0);e.bindFramebuffer(s.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer),C.texture.mipmaps.length>0?e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglFramebuffer[0]):e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let yt=0;yt<b.length;yt++){if(C.resolveDepthBuffer&&(C.depthBuffer&&(it|=s.DEPTH_BUFFER_BIT),C.stencilBuffer&&C.resolveStencilBuffer&&(it|=s.STENCIL_BUFFER_BIT)),tt){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,At.__webglColorRenderbuffer[yt]);let Pt=n.get(b[yt]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,Pt,0)}s.blitFramebuffer(0,0,G,at,0,0,G,at,it,s.NEAREST),c===!0&&(Kt.length=0,Kt.push(s.COLOR_ATTACHMENT0+yt),C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&Kt.push(xt),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Kt))}if(e.bindFramebuffer(s.READ_FRAMEBUFFER,null),e.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),tt)for(let yt=0;yt<b.length;yt++){e.bindFramebuffer(s.FRAMEBUFFER,At.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.RENDERBUFFER,At.__webglColorRenderbuffer[yt]);let Pt=n.get(b[yt]).__webglTexture;e.bindFramebuffer(s.FRAMEBUFFER,At.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+yt,s.TEXTURE_2D,Pt,0)}e.bindFramebuffer(s.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(C.depthBuffer&&C.storeMultisampledDepthBuffer===!1&&c){let b=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[b])}}}function Ht(C){return Math.min(i.maxSamples,C.samples)}function ut(C){let b=n.get(C);return C.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&b.__useRenderToTexture!==!1}function xe(C){let b=a.render.frame;h.get(C)!==b&&(h.set(C,b),C.update())}function Ft(C,b){let G=C.colorSpace,at=C.format,it=C.type;return C.isCompressedTexture===!0||C.isVideoTexture===!0||G!==ps&&G!==Ui&&(ye.getTransfer(G)===Ce?(at!==je||it!==vn)&&It("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):$t("WebGLTextures: Unsupported texture color space:",G)),b}function Vt(C){return typeof HTMLImageElement<"u"&&C instanceof HTMLImageElement?(l.width=C.naturalWidth||C.width,l.height=C.naturalHeight||C.height):typeof VideoFrame<"u"&&C instanceof VideoFrame?(l.width=C.displayWidth,l.height=C.displayHeight):(l.width=C.width,l.height=C.height),l}this.allocateTextureUnit=rt,this.resetTextureUnits=B,this.getTextureUnits=q,this.setTextureUnits=W,this.setTexture2D=st,this.setTexture2DArray=ht,this.setTexture3D=Lt,this.setTextureCube=mt,this.rebindTextures=X,this.setupRenderTarget=St,this.updateRenderTargetMipmap=I,this.updateMultisampleRenderTarget=jt,this.setupDepthRenderbuffer=U,this.setupFrameBufferTexture=wt,this.useMultisampledRTT=ut,this.dispose=H}function yg(s,t){function e(n,i=Ui){let r,a=ye.getTransfer(i);if(n===vn)return s.UNSIGNED_BYTE;if(n===Il)return s.UNSIGNED_SHORT_4_4_4_4;if(n===Ll)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Bu)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===zu)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Uu)return s.BYTE;if(n===Ou)return s.SHORT;if(n===dr)return s.UNSIGNED_SHORT;if(n===Pl)return s.INT;if(n===Un)return s.UNSIGNED_INT;if(n===ln)return s.FLOAT;if(n===sn)return s.HALF_FLOAT;if(n===ku)return s.ALPHA;if(n===Vu)return s.RGB;if(n===je)return s.RGBA;if(n===pi)return s.DEPTH_COMPONENT;if(n===xi)return s.DEPTH_STENCIL;if(n===Nl)return s.RED;if(n===Ra)return s.RED_INTEGER;if(n===es)return s.RG;if(n===Dl)return s.RG_INTEGER;if(n===Fl)return s.RGBA_INTEGER;if(n===Pa||n===Ia||n===La||n===Na)if(a===Ce)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Pa)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Na)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Pa)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Ia)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===La)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Na)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Ul||n===Ol||n===Bl||n===zl)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Ul)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ol)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Bl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===zl)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===kl||n===Vl||n===Gl||n===Hl||n===jl||n===Da||n===Wl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===kl||n===Vl)return a===Ce?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Gl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Hl)return r.COMPRESSED_R11_EAC;if(n===jl)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Da)return r.COMPRESSED_RG11_EAC;if(n===Wl)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===ql||n===Xl||n===$l||n===Yl||n===Zl||n===Jl||n===Kl||n===Ql||n===tc||n===ec||n===nc||n===ic||n===sc||n===rc)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===ql)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Xl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===$l)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Yl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Zl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Jl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Kl)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ql)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===tc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===ec)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===nc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ic)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===sc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===rc)return a===Ce?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ac||n===oc||n===lc)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ac)return a===Ce?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===oc)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===lc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===cc||n===hc||n===Fa||n===uc)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===cc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===hc)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Fa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===uc)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Rs?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:e}}var LM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,NM=`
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

}`,Kd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new na(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new wn({vertexShader:LM,fragmentShader:NM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ve(new Pi(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Qd=class extends zn{constructor(t,e){super();let n=this,i=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,f=null,u=null,d=null,p=null,v=typeof XRWebGLBinding<"u",m=new Kd,g={},y=e.getContextAttributes(),A=null,_=null,T=[],M=[],x=new ct,S=null,P=null,E=new Ke;E.viewport=new re;let N=new Ke;N.viewport=new re;let k=[E,N],D=new _l,V=null,H=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(O){let st=T[O];return st===void 0&&(st=new Qs,T[O]=st),st.getTargetRaySpace()},this.getControllerGrip=function(O){let st=T[O];return st===void 0&&(st=new Qs,T[O]=st),st.getGripSpace()},this.getHand=function(O){let st=T[O];return st===void 0&&(st=new Qs,T[O]=st),st.getHandSpace()};function J(O){let st=M.indexOf(O.inputSource);if(st===-1)return;let ht=T[st];ht!==void 0&&(ht.update(O.inputSource,O.frame,l||a),ht.dispatchEvent({type:O.type,data:O.inputSource}))}function F(){i.removeEventListener("select",J),i.removeEventListener("selectstart",J),i.removeEventListener("selectend",J),i.removeEventListener("squeeze",J),i.removeEventListener("squeezestart",J),i.removeEventListener("squeezeend",J),i.removeEventListener("end",F),i.removeEventListener("inputsourceschange",K);for(let O=0;O<T.length;O++){let st=M[O];st!==null&&(M[O]=null,T[O].disconnect(st))}V=null,H=null,m.reset();for(let O in g)delete g[O];if(t.setRenderTarget(A),d=null,u=null,f=null,i=null,_=null,rt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(x.width,x.height,!1),P!==null){let O=P.camera;O.fov=P.fov,O.zoom=P.zoom,O.updateProjectionMatrix(),P=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(O){r=O,n.isPresenting===!0&&It("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(O){o=O,n.isPresenting===!0&&It("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(O){l=O},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return f===null&&v&&(f=new XRWebGLBinding(i,e)),f},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(O){if(i=O,i!==null){if(A=t.getRenderTarget(),i.addEventListener("select",J),i.addEventListener("selectstart",J),i.addEventListener("selectend",J),i.addEventListener("squeeze",J),i.addEventListener("squeezestart",J),i.addEventListener("squeezeend",J),i.addEventListener("end",F),i.addEventListener("inputsourceschange",K),y.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(x),v&&"createProjectionLayer"in XRWebGLBinding.prototype){let ht=null,Lt=null,mt=null;y.depth&&(mt=y.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,ht=y.stencil?xi:pi,Lt=y.stencil?Rs:Un);let Nt={colorFormat:e.RGBA8,depthFormat:mt,scaleFactor:r};f=this.getBinding(),u=f.createProjectionLayer(Nt),i.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),_=new Ye(u.textureWidth,u.textureHeight,{format:je,type:vn,depthTexture:new ei(u.textureWidth,u.textureHeight,Lt,void 0,void 0,void 0,void 0,void 0,void 0,ht),stencilBuffer:y.stencil,colorSpace:t.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let ht={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,e,ht),i.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new Ye(d.framebufferWidth,d.framebufferHeight,{format:je,type:vn,colorSpace:t.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await i.requestReferenceSpace(o),rt.setContext(i),rt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function K(O){for(let st=0;st<O.removed.length;st++){let ht=O.removed[st],Lt=M.indexOf(ht);Lt>=0&&(M[Lt]=null,T[Lt].disconnect(ht))}for(let st=0;st<O.added.length;st++){let ht=O.added[st],Lt=M.indexOf(ht);if(Lt===-1){for(let Nt=0;Nt<T.length;Nt++)if(Nt>=M.length){M.push(ht),Lt=Nt;break}else if(M[Nt]===null){M[Nt]=ht,Lt=Nt;break}if(Lt===-1)break}let mt=T[Lt];mt&&mt.connect(ht)}}function j(O,st){st===null?O.matrixWorld.copy(O.matrix):O.matrixWorld.multiplyMatrices(st.matrixWorld,O.matrix),O.matrixWorldInverse.copy(O.matrixWorld).invert()}this.updateCamera=function(O){if(i===null)return;let st=O.near,ht=O.far;m.texture!==null&&(m.depthNear>0&&(st=m.depthNear),m.depthFar>0&&(ht=m.depthFar)),D.near=N.near=E.near=st,D.far=N.far=E.far=ht,(V!==D.near||H!==D.far)&&(i.updateRenderState({depthNear:D.near,depthFar:D.far}),V=D.near,H=D.far),D.layers.mask=O.layers.mask|6,E.layers.mask=D.layers.mask&-5,N.layers.mask=D.layers.mask&-3;let Lt=O.parent,mt=D.cameras;j(D,Lt);for(let Nt=0;Nt<mt.length;Nt++)j(mt[Nt],Lt);D.projectionMatrix.copy(E.projectionMatrix),D.projectionMatrixInverse.copy(E.projectionMatrixInverse),P===null&&O.isPerspectiveCamera&&(P={camera:O,fov:O.fov,zoom:O.zoom}),B(O,D,Lt)};function B(O,st,ht){ht===null?O.matrix.copy(st.matrixWorld):(O.matrix.copy(ht.matrixWorld),O.matrix.invert(),O.matrix.multiply(st.matrixWorld)),O.matrix.decompose(O.position,O.quaternion,O.scale),O.updateMatrixWorld(!0),O.projectionMatrix.copy(st.projectionMatrix),O.projectionMatrixInverse.copy(st.projectionMatrixInverse),O.isPerspectiveCamera&&(O.fov=Zs*2*Math.atan(1/O.projectionMatrix.elements[5]),O.zoom=1)}this.getCamera=function(){return D},this.getFoveation=function(){if(!(u===null&&d===null))return c},this.setFoveation=function(O){c=O,u!==null&&(u.fixedFoveation=O),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=O)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(D)},this.getCameraTexture=function(O){return g[O]};let q=null;function W(O,st){if(h=st.getViewerPose(l||a),p=st,h!==null){let ht=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let Lt=!1;ht.length!==D.cameras.length&&(D.cameras.length=0,Lt=!0);for(let pt=0;pt<ht.length;pt++){let kt=ht[pt],Jt=null;if(d!==null)Jt=d.getViewport(kt);else{let gt=f.getViewSubImage(u,kt);Jt=gt.viewport,pt===0&&(t.setRenderTargetTextures(_,gt.colorTexture,gt.depthStencilTexture),t.setRenderTarget(_))}let et=k[pt];et===void 0&&(et=new Ke,et.layers.enable(pt),et.viewport=new re,k[pt]=et),et.matrix.fromArray(kt.transform.matrix),et.matrix.decompose(et.position,et.quaternion,et.scale),et.projectionMatrix.fromArray(kt.projectionMatrix),et.projectionMatrixInverse.copy(et.projectionMatrix).invert(),et.viewport.set(Jt.x,Jt.y,Jt.width,Jt.height),pt===0&&(D.matrix.copy(et.matrix),D.matrix.decompose(D.position,D.quaternion,D.scale)),Lt===!0&&D.cameras.push(et)}let mt=i.enabledFeatures;if(mt&&mt.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&v){f=n.getBinding();let pt=f.getDepthInformation(ht[0]);pt&&pt.isValid&&pt.texture&&m.init(pt,i.renderState)}if(mt&&mt.includes("camera-access")&&v){t.state.unbindTexture(),f=n.getBinding();for(let pt=0;pt<ht.length;pt++){let kt=ht[pt].camera;if(kt){let Jt=g[kt];Jt||(Jt=new na,g[kt]=Jt);let et=f.getCameraImage(kt);Jt.sourceTexture=et}}}}for(let ht=0;ht<T.length;ht++){let Lt=M[ht],mt=T[ht];Lt!==null&&mt!==void 0&&mt.update(Lt,st,l||a)}q&&q(O,st),st.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:st}),p=null}let rt=new hg;rt.setAnimationLoop(W),this.setAnimationLoop=function(O){q=O},this.dispose=function(){}}},DM=new Yt,Ag=new he;Ag.set(-1,0,0,0,1,0,0,0,1);function FM(s,t){function e(m,g){m.matrixAutoUpdate===!0&&m.updateMatrix(),g.value.copy(m.matrix)}function n(m,g){g.color.getRGB(m.fogColor.value,Bd(s)),g.isFog?(m.fogNear.value=g.near,m.fogFar.value=g.far):g.isFogExp2&&(m.fogDensity.value=g.density)}function i(m,g,y,A,_){g.isNodeMaterial?g.uniformsNeedUpdate=!1:g.isMeshBasicMaterial?r(m,g):g.isMeshLambertMaterial?(r(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshToonMaterial?(r(m,g),f(m,g)):g.isMeshPhongMaterial?(r(m,g),h(m,g),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)):g.isMeshStandardMaterial?(r(m,g),u(m,g),g.isMeshPhysicalMaterial&&d(m,g,_)):g.isMeshMatcapMaterial?(r(m,g),p(m,g)):g.isMeshDepthMaterial?r(m,g):g.isMeshDistanceMaterial?(r(m,g),v(m,g)):g.isMeshNormalMaterial?r(m,g):g.isLineBasicMaterial?(a(m,g),g.isLineDashedMaterial&&o(m,g)):g.isPointsMaterial?c(m,g,y,A):g.isSpriteMaterial?l(m,g):g.isShadowMaterial?(m.color.value.copy(g.color),m.opacity.value=g.opacity):g.isShaderMaterial&&(g.uniformsNeedUpdate=!1)}function r(m,g){m.opacity.value=g.opacity,g.color&&m.diffuse.value.copy(g.color),g.emissive&&m.emissive.value.copy(g.emissive).multiplyScalar(g.emissiveIntensity),g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.bumpMap&&(m.bumpMap.value=g.bumpMap,e(g.bumpMap,m.bumpMapTransform),m.bumpScale.value=g.bumpScale,g.side===Tn&&(m.bumpScale.value*=-1)),g.normalMap&&(m.normalMap.value=g.normalMap,e(g.normalMap,m.normalMapTransform),m.normalScale.value.copy(g.normalScale),g.side===Tn&&m.normalScale.value.negate()),g.displacementMap&&(m.displacementMap.value=g.displacementMap,e(g.displacementMap,m.displacementMapTransform),m.displacementScale.value=g.displacementScale,m.displacementBias.value=g.displacementBias),g.emissiveMap&&(m.emissiveMap.value=g.emissiveMap,e(g.emissiveMap,m.emissiveMapTransform)),g.specularMap&&(m.specularMap.value=g.specularMap,e(g.specularMap,m.specularMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest);let y=t.get(g),A=y.envMap,_=y.envMapRotation;A&&(m.envMap.value=A,m.envMapRotation.value.setFromMatrix4(DM.makeRotationFromEuler(_)).transpose(),A.isCubeTexture&&A.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply(Ag),m.reflectivity.value=g.reflectivity,m.ior.value=g.ior,m.refractionRatio.value=g.refractionRatio),g.lightMap&&(m.lightMap.value=g.lightMap,m.lightMapIntensity.value=g.lightMapIntensity,e(g.lightMap,m.lightMapTransform)),g.aoMap&&(m.aoMap.value=g.aoMap,m.aoMapIntensity.value=g.aoMapIntensity,e(g.aoMap,m.aoMapTransform))}function a(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform))}function o(m,g){m.dashSize.value=g.dashSize,m.totalSize.value=g.dashSize+g.gapSize,m.scale.value=g.scale}function c(m,g,y,A){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.size.value=g.size*y,m.scale.value=A*.5,g.map&&(m.map.value=g.map,e(g.map,m.uvTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function l(m,g){m.diffuse.value.copy(g.color),m.opacity.value=g.opacity,m.rotation.value=g.rotation,g.map&&(m.map.value=g.map,e(g.map,m.mapTransform)),g.alphaMap&&(m.alphaMap.value=g.alphaMap,e(g.alphaMap,m.alphaMapTransform)),g.alphaTest>0&&(m.alphaTest.value=g.alphaTest)}function h(m,g){m.specular.value.copy(g.specular),m.shininess.value=Math.max(g.shininess,1e-4)}function f(m,g){g.gradientMap&&(m.gradientMap.value=g.gradientMap)}function u(m,g){m.metalness.value=g.metalness,g.metalnessMap&&(m.metalnessMap.value=g.metalnessMap,e(g.metalnessMap,m.metalnessMapTransform)),m.roughness.value=g.roughness,g.roughnessMap&&(m.roughnessMap.value=g.roughnessMap,e(g.roughnessMap,m.roughnessMapTransform)),g.envMap&&(m.envMapIntensity.value=g.envMapIntensity)}function d(m,g,y){m.ior.value=g.ior,g.diffuseRoughness>0&&(m.diffuseRoughness.value=g.diffuseRoughness,g.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=g.diffuseRoughnessMap,e(g.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),g.sheen>0&&(m.sheenColor.value.copy(g.sheenColor).multiplyScalar(g.sheen),m.sheenRoughness.value=g.sheenRoughness,g.sheenColorMap&&(m.sheenColorMap.value=g.sheenColorMap,e(g.sheenColorMap,m.sheenColorMapTransform)),g.sheenRoughnessMap&&(m.sheenRoughnessMap.value=g.sheenRoughnessMap,e(g.sheenRoughnessMap,m.sheenRoughnessMapTransform))),g.clearcoat>0&&(m.clearcoat.value=g.clearcoat,m.clearcoatRoughness.value=g.clearcoatRoughness,g.clearcoatMap&&(m.clearcoatMap.value=g.clearcoatMap,e(g.clearcoatMap,m.clearcoatMapTransform)),g.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=g.clearcoatRoughnessMap,e(g.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),g.clearcoatNormalMap&&(m.clearcoatNormalMap.value=g.clearcoatNormalMap,e(g.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(g.clearcoatNormalScale),g.side===Tn&&m.clearcoatNormalScale.value.negate())),g.dispersion>0&&(m.dispersion.value=g.dispersion),g.retroreflectivity>0&&(m.retroreflectivity.value=g.retroreflectivity),g.iridescence>0&&(m.iridescence.value=g.iridescence,m.iridescenceIOR.value=g.iridescenceIOR,m.iridescenceThicknessMinimum.value=g.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=g.iridescenceThicknessMaximum,g.iridescenceMap&&(m.iridescenceMap.value=g.iridescenceMap,e(g.iridescenceMap,m.iridescenceMapTransform)),g.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=g.iridescenceThicknessMap,e(g.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),g.transmission>0&&(m.transmission.value=g.transmission,m.transmissionSamplerMap.value=y.texture,m.transmissionSamplerSize.value.set(y.width,y.height),g.transmissionMap&&(m.transmissionMap.value=g.transmissionMap,e(g.transmissionMap,m.transmissionMapTransform)),m.thickness.value=g.thickness,g.thicknessMap&&(m.thicknessMap.value=g.thicknessMap,e(g.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=g.attenuationDistance,m.attenuationColor.value.copy(g.attenuationColor)),g.anisotropy>0&&(m.anisotropyVector.value.set(g.anisotropy*Math.cos(g.anisotropyRotation),g.anisotropy*Math.sin(g.anisotropyRotation)),g.anisotropyMap&&(m.anisotropyMap.value=g.anisotropyMap,e(g.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=g.specularIntensity,m.specularColor.value.copy(g.specularColor),g.specularColorMap&&(m.specularColorMap.value=g.specularColorMap,e(g.specularColorMap,m.specularColorMapTransform)),g.specularIntensityMap&&(m.specularIntensityMap.value=g.specularIntensityMap,e(g.specularIntensityMap,m.specularIntensityMapTransform))}function p(m,g){g.matcap&&(m.matcap.value=g.matcap)}function v(m,g){let y=t.get(g).light;m.referencePosition.value.setFromMatrixPosition(y.matrixWorld),m.nearDistance.value=y.shadow.camera.near,m.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function UM(s,t,e,n){let i={},r={};function a(y,A){let _=A.program;n.uniformBlockBinding(y,_,i[y.id])}function o(y,A){let _=i[y.id];_===void 0&&(p(y),_=c(y),i[y.id]=_,y.addEventListener("dispose",m));let T=A.program;n.updateUBOMapping(y,T);let M=t.render.frame;r[y.id]!==M&&(l(y),r[y.id]=M)}function c(y){let A=s.createBuffer(),_=y.__size,T=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,A),s.bufferData(s.UNIFORM_BUFFER,_,T),s.bindBuffer(s.UNIFORM_BUFFER,null),A}function l(y){let A=i[y.id],_=y.uniforms,T=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,A);for(let M=0,x=_.length;M<x;M++){let S=_[M];if(Array.isArray(S))for(let P=0,E=S.length;P<E;P++)h(S[P],M,P,T);else h(S,M,0,T)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,A,_,T){if(u(y,A,_,T)===!0){let M=y.__offset,x=y.value;if(Array.isArray(x)){let S=0;for(let P=0;P<x.length;P++){let E=x[P],N=v(E,!0);f(E,y.__data,S),S+=N.storage/Float32Array.BYTES_PER_ELEMENT}}else f(x,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,M,y.__data)}}function f(y,A,_){typeof y=="number"||typeof y=="boolean"?A[_]=y:y.isMatrix3?(A[_]=y.elements[0],A[_+1]=y.elements[1],A[_+2]=y.elements[2],A[_+3]=0,A[_+4]=y.elements[3],A[_+5]=y.elements[4],A[_+6]=y.elements[5],A[_+7]=0,A[_+8]=y.elements[6],A[_+9]=y.elements[7],A[_+10]=y.elements[8],A[_+11]=0):ArrayBuffer.isView(y)?A.set(y.subarray(0,A.length-_),_):y.toArray(A,_)}function u(y,A,_,T){let M=y.value,x=A+"_"+_;if(Array.isArray(M)){T[x]===void 0&&(T[x]=[]);let S=T[x],P=!1;for(let E=0;E<M.length;E++)d(M[E],S,E)===!0&&(P=!0);return P}return d(M,T,x)}function d(y,A,_){if(A[_]===void 0)return typeof y=="number"||typeof y=="boolean"?A[_]=y:ArrayBuffer.isView(y)?A[_]=y.slice():A[_]=y.clone(),!0;{let T=A[_];if(typeof y=="number"||typeof y=="boolean"){if(T!==y)return A[_]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(T.equals(y)===!1)return T.copy(y),!0}}return!1}function p(y){let A=y.uniforms,_=0,T=16;for(let x=0,S=A.length;x<S;x++){let P=Array.isArray(A[x])?A[x]:[A[x]];for(let E=0,N=P.length;E<N;E++){let k=P[E],D=Array.isArray(k.value)?k.value:[k.value],V=Array.isArray(A[x])||Array.isArray(k.value),H=_;for(let F=0,K=D.length;F<K;F++){let j=D[F],B=v(j,V),q=_%T,W=q%B.boundary,rt=q+W;_+=W,rt!==0&&T-rt<B.storage&&(_+=T-rt),F===0&&(H=_),_+=B.storage}let J=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new J((_-H)/Float32Array.BYTES_PER_ELEMENT),k.__offset=H}}let M=_%T;return M>0&&(_+=T-M),y.__size=_,y.__cache={},this}function v(y,A){let _={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(_.boundary=4,_.storage=4):y.isVector2?(_.boundary=8,_.storage=8):y.isVector3||y.isColor?(_.boundary=16,_.storage=12):y.isVector4?(_.boundary=16,_.storage=16):y.isMatrix3?(_.boundary=16,_.storage=48):y.isMatrix4?(_.boundary=16,_.storage=64):y.isTexture?It("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(_.boundary=16,_.storage=y.byteLength):It("WebGLRenderer: Unsupported uniform value type.",y),A===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function m(y){let A=y.target;A.removeEventListener("dispose",m),s.deleteBuffer(i[A.id]),delete i[A.id],delete r[A.id]}function g(){for(let y in i)s.deleteBuffer(i[y]);i={},r={}}return{bind:a,update:o,dispose:g}}var OM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Oi=null;function BM(){return Oi===null&&(Oi=new Xe(OM,16,16,es,sn),Oi.name="DFG_LUT",Oi.minFilter=Ae,Oi.magFilter=Ae,Oi.wrapS=Dn,Oi.wrapT=Dn,Oi.generateMipmaps=!1,Oi.needsUpdate=!0),Oi}var vc=class{constructor(t={}){let{canvas:e=Nd(),context:n=null,depth:i=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:u=!1,outputBufferType:d=vn}=t;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=a;let v=d,m=new Set([Fl,Dl,Ra]),g=new Set([vn,Un,dr,Rs,Il,Ll]),y=new Uint32Array(4),A=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[],intensity:[]},T=null,M=null,x=[],S=[],P=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=$n,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let E=this,N=!1,k=null,D=null,V=null,H=null;this._outputColorSpace=Nn;let J=0,F=0,K=null,j=-1,B=null,q=new re,W=new re,rt=null,O=new Bt(0),st=0,ht=e.width,Lt=e.height,mt=1,Nt=null,ue=null,pt=new re(0,0,ht,Lt),kt=new re(0,0,ht,Lt),Jt=!1,et=new Ri,gt=new Qr,dt=!1,Ot=!1,wt=new Yt,fe=new R,Xt=new re,U={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},X=!1;function St(){return K===null?mt:1}let I=n;function Kt(w,z){return e.getContext(w,z)}let jt,Ht,ut,xe,Ft,Vt,C,b,G,at,it,xt,At,tt,nt,yt,Pt,L,Z,ft,vt,Mt,Et;try{let w={alpha:!0,depth:i,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"188"}`),e.addEventListener("webglcontextlost",ee,!1),e.addEventListener("webglcontextrestored",zt,!1),e.addEventListener("webglcontextcreationerror",_t,!1),I===null){let z="webgl2";if(I=Kt(z,w),I===null)throw Kt(z)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Qt()}catch(w){throw e.removeEventListener("webglcontextlost",ee,!1),e.removeEventListener("webglcontextrestored",zt,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),$t("WebGLRenderer: "+w.message),w}function Qt(){jt=new ZA(I),jt.init(),vt=new yg(I,jt),Ht=new zA(I,jt,t,vt),ut=new PM(I,jt),Ht.reversedDepthBuffer&&u&&ut.buffers.depth.setReversed(!0),D=I.createFramebuffer(),V=I.createFramebuffer(),H=I.createFramebuffer(),xe=new QA(I),Ft=new gM,Vt=new IM(I,jt,ut,Ft,Ht,vt,xe),C=new YA(E),b=new Kx(I),Mt=new OA(I,b),G=new JA(I,b,xe,Mt),at=new e1(I,G,b,Mt,xe),L=new t1(I,Ht,Vt),nt=new kA(Ft),it=new mM(E,C,jt,Ht,Mt,nt),xt=new FM(E,Ft),At=new xM,tt=new bM(jt),Pt=new UA(E,C,ut,at,p,c),yt=new RM(E,at,Ht),Et=new UM(I,xe,Ht,ut),Z=new BA(I,jt,xe),ft=new KA(I,jt,xe),xe.programs=it.programs,E.capabilities=Ht,E.extensions=jt,E.properties=Ft,E.renderLists=At,E.shadowMap=yt,E.state=ut,E.info=xe}v!==vn&&(P=new i1(v,e.width,e.height,o,i,r));let lt=new Qd(E,I);this.xr=lt,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let w=jt.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=jt.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return mt},this.setPixelRatio=function(w){w===void 0||w===mt||(mt=w,this.setSize(ht,Lt,!1))},this.getSize=function(w){return w.set(ht,Lt)},this.setSize=function(w,z,Q=!0){if(lt.isPresenting){It("WebGLRenderer: Can't change size while VR device is presenting.");return}ht=w,Lt=z,e.width=Math.floor(w*mt),e.height=Math.floor(z*mt),Q===!0&&(e.style.width=w+"px",e.style.height=z+"px"),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,w,z)},this.getDrawingBufferSize=function(w){return w.set(ht*mt,Lt*mt).floor()},this.setDrawingBufferSize=function(w,z,Q){ht=w,Lt=z,mt=Q,e.width=Math.floor(w*Q),e.height=Math.floor(z*Q),P!==null&&P.setSize(e.width,e.height),this.setViewport(0,0,w,z)},this.setEffects=function(w){if(v===vn){$t("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(w){for(let z=0;z<w.length;z++)if(w[z].isOutputPass===!0){It("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}P.setEffects(w||[])},this.getCurrentViewport=function(w){return w.copy(q)},this.getViewport=function(w){return w.copy(pt)},this.setViewport=function(w,z,Q,$){w.isVector4?pt.set(w.x,w.y,w.z,w.w):pt.set(w,z,Q,$),ut.viewport(q.copy(pt).multiplyScalar(St()).round())},this.getScissor=function(w){return w.copy(kt)},this.setScissor=function(w,z,Q,$){w.isVector4?kt.set(w.x,w.y,w.z,w.w):kt.set(w,z,Q,$),ut.scissor(W.copy(kt).multiplyScalar(St()).round())},this.getScissorTest=function(){return Jt},this.setScissorTest=function(w){ut.setScissorTest(Jt=w)},this.setOpaqueSort=function(w){Nt=w},this.setTransparentSort=function(w){ue=w},this.getClearColor=function(w){return w.copy(Pt.getClearColor())},this.setClearColor=function(){Pt.setClearColor(...arguments)},this.getClearAlpha=function(){return Pt.getClearAlpha()},this.setClearAlpha=function(){Pt.setClearAlpha(...arguments)},this.clear=function(w=!0,z=!0,Q=!0){let $=0;if(w){let Y=!1;if(K!==null){let Ct=K.texture.format;Y=m.has(Ct)}if(Y){let Ct=K.texture.type,Wt=g.has(Ct),Rt=Pt.getClearColor(),Ut=Pt.getClearAlpha(),te=Rt.r,de=Rt.g,Me=Rt.b;Wt?(y[0]=te,y[1]=de,y[2]=Me,y[3]=Ut,I.clearBufferuiv(I.COLOR,0,y)):(A[0]=te,A[1]=de,A[2]=Me,A[3]=Ut,I.clearBufferiv(I.COLOR,0,A))}else $|=I.COLOR_BUFFER_BIT}z&&($|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Q&&($|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),$!==0&&I.clear($)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(w){w.setRenderer(this),k=w},this.dispose=function(){e.removeEventListener("webglcontextlost",ee,!1),e.removeEventListener("webglcontextrestored",zt,!1),e.removeEventListener("webglcontextcreationerror",_t,!1),P!==null&&P.dispose(),Pt.dispose(),At.dispose(),tt.dispose(),Vt.dispose(),Ft.dispose(),C.dispose(),at.dispose(),G.dispose(),Mt.dispose(),Et.dispose(),it.dispose(),lt.dispose(),lt.removeEventListener("sessionstart",ot),lt.removeEventListener("sessionend",bt),Se.stop()};function ee(w){w.preventDefault(),$r("WebGLRenderer: Context Lost."),N=!0}function zt(){$r("WebGLRenderer: Context Restored."),N=!1;let w=xe.autoReset,z=yt.enabled,Q=yt.autoUpdate,$=yt.needsUpdate,Y=yt.type;Qt(),xe.autoReset=w,yt.enabled=z,yt.autoUpdate=Q,yt.needsUpdate=$,yt.type=Y}function _t(w){$t("WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function ne(w){let z=w.target;z.removeEventListener("dispose",ne),Le(z)}function Le(w){pn(w),Ft.remove(w)}function pn(w){let z=Ft.get(w).programs;z!==void 0&&(z.forEach(function(Q){it.releaseProgram(Q)}),(w.isShaderMaterial||w.isNodeMaterial)&&it.releaseShaderCache(w))}this.renderBufferDirect=function(w,z,Q,$,Y,Ct){z===null&&(z=U);let Wt=Y.isMesh&&Y.matrixWorld.determinantAffine()<0,Rt=ai(w,z,Q,$,Y);ut.setMaterial($,Wt);let Ut=Q.index,te=1;if($.wireframe===!0){if(Ut=G.getWireframeAttribute(Q),Ut===void 0)return;te=2}let de=Q.drawRange,Me=Q.attributes.position,Zt=de.start*te,_e=(de.start+de.count)*te;Ct!==null&&(Zt=Math.max(Zt,Ct.start*te),_e=Math.min(_e,(Ct.start+Ct.count)*te)),Ut!==null?(Zt=Math.max(Zt,0),_e=Math.min(_e,Ut.count)):Me!=null&&(Zt=Math.max(Zt,0),_e=Math.min(_e,Me.count));let We=_e-Zt;if(We<0||We===1/0)return;Mt.setup(Y,$,Rt,Q,Ut);let Oe,Fe=Z;if(Ut!==null&&(Oe=b.get(Ut),Fe=ft,Fe.setIndex(Oe)),Y.isMesh)$.wireframe===!0?(ut.setLineWidth($.wireframeLinewidth*St()),Fe.setMode(I.LINES)):Fe.setMode(I.TRIANGLES);else if(Y.isLine){let yn=$.linewidth;yn===void 0&&(yn=1),ut.setLineWidth(yn*St()),Y.isLineSegments?Fe.setMode(I.LINES):Y.isLineLoop?Fe.setMode(I.LINE_LOOP):Fe.setMode(I.LINE_STRIP)}else Y.isPoints?Fe.setMode(I.POINTS):Y.isSprite&&Fe.setMode(I.TRIANGLES);if(Y.isBatchedMesh)if(jt.get("WEBGL_multi_draw"))Fe.renderMultiDraw(Y._multiDrawStarts,Y._multiDrawCounts,Y._multiDrawCount);else{let yn=Y._multiDrawStarts,qt=Y._multiDrawCounts,In=Y._multiDrawCount,Ee=Ut?b.get(Ut).bytesPerElement:1,Ds=Ft.get($).currentProgram.getUniforms();for(let An=0;An<In;An++)Ds.setValue(I,"_gl_DrawID",An),Fe.render(yn[An]/Ee,qt[An])}else if(Y.isInstancedMesh)Fe.renderInstances(Zt,We,Y.count);else if(Q.isInstancedBufferGeometry){let yn=Q._maxInstanceCount!==void 0?Q._maxInstanceCount:1/0,qt=Math.min(Q.instanceCount,yn);Fe.renderInstances(Zt,We,qt)}else Fe.render(Zt,We)};function Cn(w,z,Q,$){k!==null&&w.isNodeMaterial&&k.setObject($,w),dt===!0&&nt.setState(w,Q,!1),w.transparent===!0&&w.side===Ze&&w.forceSinglePass===!1?(w.side=Tn,w.needsUpdate=!0,Te(w,z,$),w.side=Xn,w.needsUpdate=!0,Te(w,z,$),w.side=Ze):Te(w,z,$)}this.compile=function(w,z,Q=null){Q===null&&(Q=w),k!==null&&k.renderStart(w,z,Q),M=tt.get(Q),M.init(z),S.push(M),Q.traverseVisible(function(Y){Y.isLight&&Y.layers.test(z.layers)&&(M.pushLight(Y),Y.castShadow&&M.pushShadow(Y))}),w!==Q&&w.traverseVisible(function(Y){Y.isLight&&Y.layers.test(z.layers)&&(M.pushLight(Y),Y.castShadow&&M.pushShadow(Y))}),M.setupLights(),k!==null&&k.updateLights(M.state.lightsArray),Ot=this.localClippingEnabled,dt=nt.init(this.clippingPlanes,Ot),dt===!0&&nt.setGlobalState(this.clippingPlanes,z),k!==null&&yt.render(M.state.shadowsArray,Q,z);let $=new Set;return w.traverse(function(Y){if(!(Y.isMesh||Y.isPoints||Y.isLine||Y.isSprite))return;let Ct=Y.material;if(Ct)if(Array.isArray(Ct))for(let Wt=0;Wt<Ct.length;Wt++){let Rt=Ct[Wt];Cn(Rt,Q,z,Y),$.add(Rt)}else Cn(Ct,Q,z,Y),$.add(Ct)}),M=S.pop(),k!==null&&k.renderEnd(),$},this.compileAsync=function(w,z,Q=null){let $=this.compile(w,z,Q);return new Promise(Y=>{function Ct(){if($.forEach(function(Wt){let Ut=Ft.get(Wt).currentProgram;(Ut===void 0||Ut.isReady())&&$.delete(Wt)}),$.size===0){Y(w);return}setTimeout(Ct,10)}jt.get("KHR_parallel_shader_compile")!==null?Ct():setTimeout(Ct,10)})};let Rn=null;function ss(w){Rn&&Rn(w)}function ot(){Se.stop()}function bt(){Se.start()}let Se=new hg;Se.setAnimationLoop(ss),typeof self<"u"&&Se.setContext(self),this.setAnimationLoop=function(w){Rn=w,lt.setAnimationLoop(w),w===null?Se.stop():Se.start()},lt.addEventListener("sessionstart",ot),lt.addEventListener("sessionend",bt),this.render=function(w,z){if(z!==void 0&&z.isCamera!==!0){$t("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(N===!0)return;k!==null&&k.renderStart(w,z);let Q=lt.enabled===!0&&lt.isPresenting===!0,$=P!==null&&(K===null||Q)&&P.begin(E,K);if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),z.parent===null&&z.matrixWorldAutoUpdate===!0&&z.updateMatrixWorld(),lt.enabled===!0&&lt.isPresenting===!0&&(P===null||P.isCompositing()===!1)&&(lt.cameraAutoUpdate===!0&&lt.updateCamera(z),z=lt.getCamera()),w.isScene===!0&&w.onBeforeRender(E,w,z,K),M=tt.get(w,S.length),M.init(z),M.state.textureUnits=Vt.getTextureUnits(),S.push(M),wt.multiplyMatrices(z.projectionMatrix,z.matrixWorldInverse),z.isArrayCamera?gt.setFromArrayCamera(z):et.setFromProjectionMatrix(wt,Bn,z.reversedDepth),Ot=this.localClippingEnabled,dt=nt.init(this.clippingPlanes,Ot),T=At.get(w,x.length),T.init(),x.push(T),this.info.render.frame++,lt.enabled===!0&&lt.isPresenting===!0){let Wt=E.xr.getDepthSensingMesh();Wt!==null&&me(Wt,z,-1/0,E.sortObjects)}me(w,z,0,E.sortObjects),T.finish(),k!==null&&k.updateLights(M.state.lightsArray),E.sortObjects===!0&&T.sort(Nt,ue),X=lt.enabled===!1||lt.isPresenting===!1||lt.hasDepthSensing()===!1,X&&Pt.addToRenderList(T,w),this.info.autoReset===!0&&this.info.reset(),dt===!0&&nt.beginShadows();let Y=M.state.shadowsArray;if(yt.render(Y,w,z),dt===!0&&nt.endShadows(),($&&P.hasRenderPass())===!1){let Wt=T.opaque,Rt=T.transmissive;if(M.setupLights(),z.isArrayCamera){let Ut=z.cameras;if(Rt.length>0)for(let te=0,de=Ut.length;te<de;te++){let Me=Ut[te];be(Wt,Rt,w,Me)}X&&Pt.render(w);for(let te=0,de=Ut.length;te<de;te++){let Me=Ut[te];Be(T,w,Me,Me.viewport)}}else Rt.length>0&&be(Wt,Rt,w,z),X&&Pt.render(w),Be(T,w,z)}K!==null&&F===0&&(Vt.updateMultisampleRenderTarget(K),Vt.updateRenderTargetMipmap(K)),$&&P.end(E),w.isScene===!0&&w.onAfterRender(E,w,z),Mt.resetDefaultState(),j=-1,B=null,S.pop(),S.length>0?(M=S[S.length-1],Vt.setTextureUnits(M.state.textureUnits),dt===!0&&nt.setGlobalState(E.clippingPlanes,M.state.camera)):M=null,x.pop(),x.length>0?T=x[x.length-1]:T=null,k!==null&&k.renderEnd()};function me(w,z,Q,$){if(w.visible===!1)return;if(w.layers.test(z.layers)){if(w.isGroup)Q=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(z);else if(w.isLight)M.pushLight(w),w.castShadow&&M.pushShadow(w);else if(w.isSprite){let Wt=z.isArrayCamera?gt:et;if(!w.frustumCulled||w.intersectsFrustum(Wt)){$&&Xt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(wt);let Rt=at.update(w),Ut=w.material;Ut.visible&&T.push(w,Rt,Ut,Q,Xt.z,null,z)}}else if(w.isMesh||w.isLine||w.isPoints){let Wt=z.isArrayCamera?gt:et;if(!w.frustumCulled||w.intersectsFrustum(Wt)){let Rt=at.update(w),Ut=w.material;if($&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Xt.copy(w.boundingSphere.center)):(Rt.boundingSphere===null&&Rt.computeBoundingSphere(),Xt.copy(Rt.boundingSphere.center)),Xt.applyMatrix4(w.matrixWorld).applyMatrix4(wt)),Array.isArray(Ut)){let te=Rt.groups;for(let de=0,Me=te.length;de<Me;de++){let Zt=te[de],_e=Ut[Zt.materialIndex];_e&&_e.visible&&T.push(w,Rt,_e,Q,Xt.z,Zt,z)}}else Ut.visible&&T.push(w,Rt,Ut,Q,Xt.z,null,z)}}}let Ct=w.children;for(let Wt=0,Rt=Ct.length;Wt<Rt;Wt++)me(Ct[Wt],z,Q,$)}function Be(w,z,Q,$){let{opaque:Y,transmissive:Ct,transparent:Wt}=w;M.setupLightsView(Q),dt===!0&&nt.setGlobalState(E.clippingPlanes,Q),$&&ut.viewport(q.copy($)),Y.length>0&&Ue(Y,z,Q),Ct.length>0&&Ue(Ct,z,Q),Wt.length>0&&Ue(Wt,z,Q),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function be(w,z,Q,$){if((Q.isScene===!0?Q.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[$.id]===void 0){let Zt=jt.has("EXT_color_buffer_half_float")||jt.has("EXT_color_buffer_float");M.state.transmissionRenderTarget[$.id]=new Ye(1,1,{generateMipmaps:!0,type:Zt?sn:vn,minFilter:Yn,samples:Math.max(4,Ht.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ye.workingColorSpace})}let Ct=M.state.transmissionRenderTarget[$.id],Wt=$.viewport||q;Ct.setSize(Wt.z*E.transmissionResolutionScale,Wt.w*E.transmissionResolutionScale);let Rt=E.getRenderTarget(),Ut=E.getActiveCubeFace(),te=E.getActiveMipmapLevel();E.setRenderTarget(Ct),E.getClearColor(O),st=E.getClearAlpha(),st<1&&E.setClearColor(16777215,.5),E.clear(),X&&Pt.render(Q);let de=E.toneMapping;E.toneMapping=$n;let Me=$.viewport;if($.viewport!==void 0&&($.viewport=void 0),M.setupLightsView($),dt===!0&&nt.setGlobalState(E.clippingPlanes,$),Ue(w,Q,$),Vt.updateMultisampleRenderTarget(Ct),Vt.updateRenderTargetMipmap(Ct),jt.has("WEBGL_multisampled_render_to_texture")===!1){let Zt=!1;for(let _e=0,We=z.length;_e<We;_e++){let Oe=z[_e],{object:Fe,geometry:yn,material:qt,group:In}=Oe;if(qt.side===Ze&&Fe.layers.test($.layers)){let Ee=qt.side;qt.side=Tn,qt.needsUpdate=!0,ke(Fe,Q,$,yn,qt,In),qt.side=Ee,qt.needsUpdate=!0,Zt=!0}}Zt===!0&&(Vt.updateMultisampleRenderTarget(Ct),Vt.updateRenderTargetMipmap(Ct))}E.setRenderTarget(Rt,Ut,te),E.setClearColor(O,st),Me!==void 0&&($.viewport=Me),E.toneMapping=de}function Ue(w,z,Q){let $=z.isScene===!0?z.overrideMaterial:null;for(let Y=0,Ct=w.length;Y<Ct;Y++){let Wt=w[Y],{object:Rt,geometry:Ut,group:te}=Wt,de=Wt.material;de.allowOverride===!0&&$!==null&&(de=$),Rt.layers.test(Q.layers)&&ke(Rt,z,Q,Ut,de,te)}}function ke(w,z,Q,$,Y,Ct){k!==null&&Y.isNodeMaterial&&k.setObject(w,Y),w.onBeforeRender(E,z,Q,$,Y,Ct),w.modelViewMatrix.multiplyMatrices(Q.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),Y.onBeforeRender(E,z,Q,$,w,Ct),Y.transparent===!0&&Y.side===Ze&&Y.forceSinglePass===!1?(Y.side=Tn,Y.needsUpdate=!0,E.renderBufferDirect(Q,z,$,Y,w,Ct),Y.side=Xn,Y.needsUpdate=!0,E.renderBufferDirect(Q,z,$,Y,w,Ct),Y.side=Ze):E.renderBufferDirect(Q,z,$,Y,w,Ct),w.onAfterRender(E,z,Q,$,Y,Ct)}function Ve(w){let z=0;for(let Q of w)Q.texture!==null&&z++;return z}function Te(w,z,Q){z.isScene!==!0&&(z=U);let $=Ft.get(w),Y=M.state.lights,Ct=M.state.shadowsArray,Wt=Y.state.version,Rt=it.getParameters(w,Y.state,Ct,z,Q,M.state.lightProbeGridArray),Ut=it.getProgramCacheKey(Rt),te=$.programs;$.environment=w.isMeshStandardMaterial||w.isMeshLambertMaterial||w.isMeshPhongMaterial?z.environment:null,$.fog=z.fog;let de=w.isMeshStandardMaterial||w.isMeshLambertMaterial&&!w.envMap||w.isMeshPhongMaterial&&!w.envMap;$.envMap=C.get(w.envMap||$.environment,de),$.envMapRotation=$.environment!==null&&w.envMap===null?z.environmentRotation:w.envMapRotation,te===void 0&&(w.addEventListener("dispose",ne),te=new Map,$.programs=te,$.programVariants=new Map);let Me=te.get(Ut);if(Me!==void 0){if($.currentProgram===Me&&$.lightsStateVersion===Wt)return Jn(w,Rt),Me}else Rt.uniforms=it.getUniforms(w),k!==null&&w.isNodeMaterial&&k.build(w,Q,Rt),w.onBeforeCompile(Rt,E),Me=it.acquireProgram(Rt,Ut),te.set(Ut,Me),$.uniforms=Rt.uniforms;let Zt=$.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Zt.clippingPlanes=nt.uniform),Jn(w,Rt),$.needsLights=Ac(w),$.lightsStateVersion=Wt,$.needsLights&&(Zt.ambientLightColor.value=Y.state.ambient,Zt.sunLights.value=Y.state.sun,Zt.sunLightShadows.value=Y.state.sunShadow,Zt.directionalLights.value=Y.state.directional,Zt.directionalLightShadows.value=Y.state.directionalShadow,Zt.spotLights.value=Y.state.spot,Zt.spotLightShadows.value=Y.state.spotShadow,Zt.rectAreaLights.value=Y.state.rectArea,Zt.ltc_1.value=Y.state.rectAreaLTC1,Zt.ltc_2.value=Y.state.rectAreaLTC2,Zt.pointLights.value=Y.state.point,Zt.pointLightShadows.value=Y.state.pointShadow,Zt.hemisphereLights.value=Y.state.hemi,Zt.sunShadowMatrix.value=Y.state.sunShadowMatrix,Zt.sunShadowCascade.value=Y.state.sunShadowCascade,Zt.directionalShadowMatrix.value=Y.state.directionalShadowMatrix,Zt.spotLightMatrix.value=Y.state.spotLightMatrix,Zt.spotLightMap.value=Y.state.spotLightMap,Zt.pointShadowMatrix.value=Y.state.pointShadowMatrix),$.numLightProbeGrids=Ve(M.state.lightProbeGridArray),$.currentProgram=Me,$.uniformsList=null,Me}function ce(w,z,Q,$,Y){let Ct=Ft.get(w),Wt=Ct.currentProgram.id+","+$+","+Y,Rt=Ct.programVariants.get(Wt);return Rt===void 0?(Rt=Te(w,z,Q),Ct.programVariants.set(Wt,Rt)):(Ct.currentProgram=Rt,Ct.uniformsList=null,Ct.outputColorSpace=$,Ct.toneMapping=Y),Rt}function Pn(w){if(w.uniformsList===null){let z=w.currentProgram.getUniforms();w.uniformsList=Oa.seqWithValue(z.seq,w.uniforms)}return w.uniformsList}function Jn(w,z){let Q=Ft.get(w);Q.outputColorSpace=z.outputColorSpace,Q.batching=z.batching,Q.batchingColor=z.batchingColor,Q.instancing=z.instancing,Q.instancingColor=z.instancingColor,Q.instancingMorph=z.instancingMorph,Q.skinning=z.skinning,Q.morphTargets=z.morphTargets,Q.morphNormals=z.morphNormals,Q.morphColors=z.morphColors,Q.morphTargetsCount=z.morphTargetsCount,Q.numClippingPlanes=z.numClippingPlanes,Q.numIntersection=z.numClipIntersection,Q.vertexAlphas=z.vertexAlphas,Q.vertexTangents=z.vertexTangents,Q.toneMapping=z.toneMapping}function ai(w,z,Q,$,Y){z.isScene!==!0&&(z=U),Vt.resetTextureUnits();let Ct=z.fog,Wt=$.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial?z.environment:null,Rt=K===null?E.outputColorSpace:K.isXRRenderTarget===!0?K.texture.colorSpace:ye.workingColorSpace,Ut=$.isMeshStandardMaterial||$.isMeshLambertMaterial&&!$.envMap||$.isMeshPhongMaterial&&!$.envMap,te=C.get($.envMap||Wt,Ut),de=$.vertexColors===!0&&!!Q.attributes.color&&Q.attributes.color.itemSize===4,Me=!!Q.attributes.tangent&&(!!$.normalMap||$.anisotropy>0),Zt=!!Q.morphAttributes.position,_e=!!Q.morphAttributes.normal,We=!!Q.morphAttributes.color,Oe=$n;$.toneMapped&&(K===null||K.isXRRenderTarget===!0)&&(Oe=E.toneMapping);let Fe=Q.morphAttributes.position||Q.morphAttributes.normal||Q.morphAttributes.color,yn=Fe!==void 0?Fe.length:0,qt=Ft.get($),In=M.state.lights;if(dt===!0&&(Ot===!0||w!==B)){let ze=w===B&&$.id===j;nt.setState($,w,ze)}let Ee=!1,Ds=!1;$.version===qt.__version?qt.needsLights&&qt.lightsStateVersion!==In.state.version||Y.isBatchedMesh&&qt.batching===!1||!Y.isBatchedMesh&&qt.batching===!0||Y.isBatchedMesh&&qt.batchingColor===!0&&Y._colorsTexture===null||Y.isBatchedMesh&&qt.batchingColor===!1&&Y._colorsTexture!==null||Y.isInstancedMesh&&qt.instancing===!1||!Y.isInstancedMesh&&qt.instancing===!0||Y.isSkinnedMesh&&qt.skinning===!1||!Y.isSkinnedMesh&&qt.skinning===!0||Y.isInstancedMesh&&qt.instancingColor===!0&&Y.instanceColor===null||Y.isInstancedMesh&&qt.instancingColor===!1&&Y.instanceColor!==null||Y.isInstancedMesh&&qt.instancingMorph===!0&&Y.morphTexture===null||Y.isInstancedMesh&&qt.instancingMorph===!1&&Y.morphTexture!==null||qt.envMap!==te||$.fog===!0&&qt.fog!==Ct||qt.numClippingPlanes!==void 0&&(qt.numClippingPlanes!==nt.numPlanes||qt.numIntersection!==nt.numIntersection)||qt.vertexAlphas!==de||qt.vertexTangents!==Me||qt.morphTargets!==Zt||qt.morphNormals!==_e||qt.morphColors!==We||qt.morphTargetsCount!==yn||qt.numLightProbeGrids!==Ve(M.state.lightProbeGridArray)?Ee=!0:(qt.outputColorSpace!==Rt||qt.toneMapping!==Oe)&&(Ds=!0):(Ee=!0,qt.__version=$.version);let An=qt.currentProgram;(Ee===!0||Ds===!0)&&(An=Ds===!0?ce($,z,Y,Rt,Oe):Te($,z,Y),k&&$.isNodeMaterial&&k.onUpdateProgram($,An,qt));let Mc=!1,as=!1,Fs=!1,we=An.getUniforms(),un=qt.uniforms;if(ut.useProgram(An.program)&&(Mc=!0,as=!0,Fs=!0),$.id!==j&&(j=$.id,as=!0),Mc||B!==w){ut.buffers.depth.getReversed()&&w.reversedDepth!==!0&&(w._reversedDepth=!0,w.updateProjectionMatrix()),we.setValue(I,"projectionMatrix",w.projectionMatrix),we.setValue(I,"viewMatrix",w.matrixWorldInverse);let an=we.map.cameraPosition;an!==void 0&&an.setValue(I,fe.setFromMatrixPosition(w.matrixWorld)),Ht.logarithmicDepthBuffer&&we.setValue(I,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),($.isMeshPhongMaterial||$.isMeshToonMaterial||$.isMeshLambertMaterial||$.isMeshBasicMaterial||$.isMeshStandardMaterial||$.isShaderMaterial)&&we.setValue(I,"isOrthographic",w.isOrthographicCamera===!0),B!==w&&(B=w,as=!0,Fs=!0)}if(qt.needsLights&&(In.state.sunShadowMap.length>0&&we.setValue(I,"sunShadowMap",In.state.sunShadowMap,Vt),In.state.directionalShadowMap.length>0&&we.setValue(I,"directionalShadowMap",In.state.directionalShadowMap,Vt),In.state.spotShadowMap.length>0&&we.setValue(I,"spotShadowMap",In.state.spotShadowMap,Vt),In.state.pointShadowMap.length>0&&we.setValue(I,"pointShadowMap",In.state.pointShadowMap,Vt)),Y.isSkinnedMesh){we.setOptional(I,Y,"bindMatrix"),we.setOptional(I,Y,"bindMatrixInverse");let ze=Y.skeleton;ze&&(ze.boneTexture===null&&ze.computeBoneTexture(),we.setValue(I,"boneTexture",ze.boneTexture,Vt))}Y.isBatchedMesh&&(we.setOptional(I,Y,"batchingTexture"),we.setValue(I,"batchingTexture",Y._matricesTexture,Vt),we.setOptional(I,Y,"batchingIdTexture"),we.setValue(I,"batchingIdTexture",Y._indirectTexture,Vt),we.setOptional(I,Y,"batchingColorTexture"),Y._colorsTexture!==null&&we.setValue(I,"batchingColorTexture",Y._colorsTexture,Vt));let oi=Q.morphAttributes;if((oi.position!==void 0||oi.normal!==void 0||oi.color!==void 0)&&L.update(Y,Q,An),(as||qt.receiveShadow!==Y.receiveShadow)&&(qt.receiveShadow=Y.receiveShadow,we.setValue(I,"receiveShadow",Y.receiveShadow)),($.isMeshStandardMaterial||$.isMeshLambertMaterial||$.isMeshPhongMaterial)&&$.envMap===null&&z.environment!==null&&(un.envMapIntensity.value=z.environmentIntensity),un.dfgLUT!==void 0&&(un.dfgLUT.value=BM()),as){if(we.setValue(I,"toneMappingExposure",E.toneMappingExposure),qt.needsLights&&rs(un,Fs),Ct&&$.fog===!0&&xt.refreshFogUniforms(un,Ct),xt.refreshMaterialUniforms(un,$,mt,Lt,M.state.transmissionRenderTarget[w.id]),qt.needsLights&&qt.numLightProbeGrids>0){let ze=_,an=0;for(let Si of M.state.lightProbeGridArray)Si.texture!==null&&(ze.textures[an]=Si.texture,ze.min[an]=Si.boundingBox.min,ze.max[an]=Si.boundingBox.max,ze.resolution[an]=Si.resolution,ze.intensity[an]=Si.intensity,an++);for(let Si in ze)ze[Si].length=an;un.probesSH.value=ze.textures,un.probesMin.value=ze.min,un.probesMax.value=ze.max,un.probesResolution.value=ze.resolution,un.probesIntensity.value=ze.intensity}Oa.upload(I,Pn(qt),un,Vt)}if($.isShaderMaterial&&$.uniformsNeedUpdate===!0&&(Oa.upload(I,Pn(qt),un,Vt),$.uniformsNeedUpdate=!1),$.isSpriteMaterial&&we.setValue(I,"center",Y.center),we.setValue(I,"modelViewMatrix",Y.modelViewMatrix),we.setValue(I,"normalMatrix",Y.normalMatrix),we.setValue(I,"modelMatrix",Y.matrixWorld),$.uniformsGroups!==void 0){let ze=$.uniformsGroups;for(let an=0,Si=ze.length;an<Si;an++){let up=ze[an];Et.update(up,An),Et.bind(up,An)}}return An}function rs(w,z){w.ambientLightColor.needsUpdate=z,w.sunLights.needsUpdate=z,w.sunLightShadows.needsUpdate=z,w.directionalLights.needsUpdate=z,w.directionalLightShadows.needsUpdate=z,w.pointLights.needsUpdate=z,w.pointLightShadows.needsUpdate=z,w.spotLights.needsUpdate=z,w.spotLightShadows.needsUpdate=z,w.rectAreaLights.needsUpdate=z,w.hemisphereLights.needsUpdate=z}function Ac(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return J},this.getActiveMipmapLevel=function(){return F},this.getRenderTarget=function(){return K},this.setRenderTargetTextures=function(w,z,Q){let $=Ft.get(w);$.__autoAllocateDepthBuffer=w.resolveDepthBuffer===!1,$.__autoAllocateDepthBuffer===!1&&($.__useRenderToTexture=!1),Ft.get(w.texture).__webglTexture=z,Ft.get(w.depthTexture).__webglTexture=$.__autoAllocateDepthBuffer?void 0:Q,$.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(w,z){let Q=Ft.get(w);Q.__webglFramebuffer=z,Q.__useDefaultFramebuffer=z===void 0},this.setRenderTarget=function(w,z=0,Q=0){K=w,J=z,F=Q;let $=null,Y=!1,Ct=!1;if(w){let Rt=Ft.get(w);if(Rt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(I.FRAMEBUFFER,Rt.__webglFramebuffer),q.copy(w.viewport),W.copy(w.scissor),rt=w.scissorTest,ut.viewport(q),ut.scissor(W),ut.setScissorTest(rt),j=-1;return}else if(Rt.__webglFramebuffer===void 0)Vt.setupRenderTarget(w);else if(Rt.__hasExternalTextures)Vt.rebindTextures(w,Ft.get(w.texture).__webglTexture,Ft.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let de=w.depthTexture;if(Rt.__boundDepthTexture!==de){if(de!==null&&Ft.has(de)&&(w.width!==de.image.width||w.height!==de.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Vt.setupDepthRenderbuffer(w)}}let Ut=w.texture;(Ut.isData3DTexture||Ut.isDataArrayTexture||Ut.isCompressedArrayTexture)&&(Ct=!0);let te=Ft.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(te[z])?$=te[z][Q]:$=te[z],Y=!0):w.samples>0&&Vt.useMultisampledRTT(w)===!1?$=Ft.get(w).__webglMultisampledFramebuffer:Array.isArray(te)?$=te[Q]:$=te,q.copy(w.viewport),W.copy(w.scissor),rt=w.scissorTest}else q.copy(pt).multiplyScalar(mt).round(),W.copy(kt).multiplyScalar(mt).round(),rt=Jt;if(Q!==0&&($=D),ut.bindFramebuffer(I.FRAMEBUFFER,$)&&ut.drawBuffers(w,$),ut.viewport(q),ut.scissor(W),ut.setScissorTest(rt),Y){let Rt=Ft.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+z,Rt.__webglTexture,Q)}else if(Ct){let Rt=z;for(let Ut=0;Ut<w.textures.length;Ut++){let te=Ft.get(w.textures[Ut]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+Ut,te.__webglTexture,Q,Rt)}}else if(w!==null&&Q!==0){let Rt=Ft.get(w.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,Rt.__webglTexture,Q)}j=-1};function Wa(w){let z=Ft.get(w);return(z.__readFormat!==w.format||z.__readType!==w.type)&&(z.__readFormat=w.format,z.__readType=w.type,z.__formatReadable=Ht.textureFormatReadable(w.format),z.__typeReadable=Ht.textureTypeReadable(w.type)),z}this.readRenderTargetPixels=function(w,z,Q,$,Y,Ct,Wt,Rt=0){if(!(w&&w.isWebGLRenderTarget)){$t("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Ut=Ft.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ut=Ut[Wt]),Array.isArray(Ut)&&(Ut=Ut[0]),Ut){let te=ut.getBoundFramebuffer(I.READ_FRAMEBUFFER);ut.bindFramebuffer(I.READ_FRAMEBUFFER,Ut);try{let de=w.textures[Rt],Me=de.format,Zt=de.type;w.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Rt);let _e=Wa(de);if(_e.__formatReadable===!1){$t("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(_e.__typeReadable===!1){$t("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}z>=0&&z<=w.width-$&&Q>=0&&Q<=w.height-Y&&I.readPixels(z,Q,$,Y,vt.convert(Me),vt.convert(Zt),Ct)}finally{ut.bindFramebuffer(I.READ_FRAMEBUFFER,te)}}},this.readRenderTargetPixelsAsync=async function(w,z,Q,$,Y,Ct,Wt,Rt=0){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Ut=Ft.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&Wt!==void 0&&(Ut=Ut[Wt]),Array.isArray(Ut)&&(Ut=Ut[0]),Ut)if(z>=0&&z<=w.width-$&&Q>=0&&Q<=w.height-Y){let te=ut.getBoundFramebuffer(I.READ_FRAMEBUFFER);ut.bindFramebuffer(I.READ_FRAMEBUFFER,Ut);let de=w.textures[Rt],Me=de.format,Zt=de.type;w.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+Rt);let _e=Wa(de);if(_e.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(_e.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let We=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,We),I.bufferData(I.PIXEL_PACK_BUFFER,Ct.byteLength,I.STREAM_READ),I.readPixels(z,Q,$,Y,vt.convert(Me),vt.convert(Zt),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),ut.bindFramebuffer(I.READ_FRAMEBUFFER,te);let Oe=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await P0(I,Oe,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,We),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,Ct),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(We),I.deleteSync(Oe),Ct}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(w,z=null,Q=0){let $=Math.pow(2,-Q),Y=Math.floor(w.image.width*$),Ct=Math.floor(w.image.height*$),Wt=z!==null?z.x:0,Rt=z!==null?z.y:0;Vt.setTexture2D(w,0),ut.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,Q,0,0,Wt,Rt,Y,Ct),ut.unbindTexture()},this.copyTextureToTexture=function(w,z,Q=null,$=null,Y=0,Ct=0){let Wt,Rt,Ut,te,de,Me,Zt,_e,We,Oe=w.isCompressedTexture?w.mipmaps[Ct]:w.image;if(Q!==null)Wt=Q.max.x-Q.min.x,Rt=Q.max.y-Q.min.y,Ut=Q.isBox3?Q.max.z-Q.min.z:1,te=Q.min.x,de=Q.min.y,Me=Q.isBox3?Q.min.z:0;else{let we=Math.pow(2,-Y);Wt=Math.floor(w.width*we),Rt=Math.floor(w.height*we),w.isDataArrayTexture?Ut=Oe.depth:w.isData3DTexture?Ut=Math.floor(Oe.depth*we):Ut=1,te=0,de=0,Me=0}$!==null?(Zt=$.x,_e=$.y,We=$.z):(Zt=0,_e=0,We=0);let Fe=vt.convert(z.format),yn=vt.convert(z.type),qt;z.isData3DTexture?(Vt.setTexture3D(z,0),qt=I.TEXTURE_3D):z.isDataArrayTexture||z.isCompressedArrayTexture?(Vt.setTexture2DArray(z,0),qt=I.TEXTURE_2D_ARRAY):(Vt.setTexture2D(z,0),qt=I.TEXTURE_2D),ut.activeTexture(I.TEXTURE0),ut.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,z.flipY),ut.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,z.premultiplyAlpha),ut.pixelStorei(I.UNPACK_ALIGNMENT,z.unpackAlignment);let In=ut.getParameter(I.UNPACK_ROW_LENGTH),Ee=ut.getParameter(I.UNPACK_IMAGE_HEIGHT),Ds=ut.getParameter(I.UNPACK_SKIP_PIXELS),An=ut.getParameter(I.UNPACK_SKIP_ROWS),Mc=ut.getParameter(I.UNPACK_SKIP_IMAGES);ut.pixelStorei(I.UNPACK_ROW_LENGTH,Oe.width),ut.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Oe.height),ut.pixelStorei(I.UNPACK_SKIP_PIXELS,te),ut.pixelStorei(I.UNPACK_SKIP_ROWS,de),ut.pixelStorei(I.UNPACK_SKIP_IMAGES,Me);let as=w.isDataArrayTexture||w.isData3DTexture,Fs=z.isDataArrayTexture||z.isData3DTexture;if(w.isDepthTexture){let we=Ft.get(w),un=Ft.get(z),oi=Ft.get(we.__renderTarget),ze=Ft.get(un.__renderTarget);ut.bindFramebuffer(I.READ_FRAMEBUFFER,oi.__webglFramebuffer),ut.bindFramebuffer(I.DRAW_FRAMEBUFFER,ze.__webglFramebuffer);for(let an=0;an<Ut;an++)as&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ft.get(w).__webglTexture,Y,Me+an),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,Ft.get(z).__webglTexture,Ct,We+an)),I.blitFramebuffer(te,de,te+Wt,de+Rt,Zt,_e,Zt+Wt,_e+Rt,I.DEPTH_BUFFER_BIT,I.NEAREST);ut.bindFramebuffer(I.READ_FRAMEBUFFER,null),ut.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(Y!==0||w.isRenderTargetTexture||Ft.has(w)){let we=Ft.get(w),un=Ft.get(z);ut.bindFramebuffer(I.READ_FRAMEBUFFER,V),ut.bindFramebuffer(I.DRAW_FRAMEBUFFER,H);for(let oi=0;oi<Ut;oi++)as?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,we.__webglTexture,Y,Me+oi):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,we.__webglTexture,Y),Fs?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,un.__webglTexture,Ct,We+oi):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,un.__webglTexture,Ct),Y!==0?I.blitFramebuffer(te,de,te+Wt,de+Rt,Zt,_e,Zt+Wt,_e+Rt,I.COLOR_BUFFER_BIT,I.NEAREST):Fs?I.copyTexSubImage3D(qt,Ct,Zt,_e,We+oi,te,de,Wt,Rt):I.copyTexSubImage2D(qt,Ct,Zt,_e,te,de,Wt,Rt);ut.bindFramebuffer(I.READ_FRAMEBUFFER,null),ut.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else Fs?w.isDataTexture||w.isData3DTexture?I.texSubImage3D(qt,Ct,Zt,_e,We,Wt,Rt,Ut,Fe,yn,Oe.data):z.isCompressedArrayTexture?I.compressedTexSubImage3D(qt,Ct,Zt,_e,We,Oe.width,Oe.height,Ut,Fe,Oe.data):I.texSubImage3D(qt,Ct,Zt,_e,We,Wt,Rt,Ut,Fe,yn,Oe):w.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,Ct,Zt,_e,Wt,Rt,Fe,yn,Oe.data):w.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,Ct,Zt,_e,Oe.width,Oe.height,Fe,Oe.data):I.texSubImage2D(I.TEXTURE_2D,Ct,Zt,_e,Wt,Rt,Fe,yn,Oe);ut.pixelStorei(I.UNPACK_ROW_LENGTH,In),ut.pixelStorei(I.UNPACK_IMAGE_HEIGHT,Ee),ut.pixelStorei(I.UNPACK_SKIP_PIXELS,Ds),ut.pixelStorei(I.UNPACK_SKIP_ROWS,An),ut.pixelStorei(I.UNPACK_SKIP_IMAGES,Mc),Ct===0&&z.generateMipmaps===!0&&z.mipmapsAutoUpdate===!0&&I.generateMipmap(qt),ut.unbindTexture()},this.initRenderTarget=function(w){Ft.get(w).__webglFramebuffer===void 0&&Vt.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?Vt.setTextureCube(w,0):w.isData3DTexture?Vt.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?Vt.setTexture2DArray(w,0):Vt.setTexture2D(w,0),ut.unbindTexture()},this.resetState=function(){J=0,F=0,K=null,ut.reset(),Mt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Bn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=ye._getDrawingBufferColorSpace(t),e.unpackColorSpace=ye._getUnpackColorSpace()}};var tp={};function ep(s,t,e,n=1,i){if(!(t>5e-4)||s>=.9995||s<=.02)throw new Error(`\u8272\u898F\u7D04\u9055\u53CD L=${s} C=${t}`);let r=e*Math.PI/180,a=t*Math.cos(r),o=t*Math.sin(r),c=s+.3963377774*a+.2158037573*o,l=s-.1055613458*a-.0638541728*o,h=s-.0894841775*a-1.291485548*o;c=c**3,l=l**3,h=h**3;let f=new R(4.0767416621*c-3.3077115913*l+.2309699292*h,-1.2684380046*c+2.6097574011*l-.3413193965*h,-.0041960863*c-.7034186147*l+1.707614701*h);return f.x=Math.max(f.x,0),f.y=Math.max(f.y,0),f.z=Math.max(f.z,0),tp[i||`${s}/${t}/${e}`]=[s,t,e],f.multiplyScalar(n)}var Tt=(s,t,e,n=1)=>{let i=ep(s,t,e,n);return`vec3(${i.x.toFixed(5)},${i.y.toFixed(5)},${i.z.toFixed(5)})`};var np=new R(.9,.36,.24).normalize(),Qu=(s,t=()=>new re)=>Array.from({length:s},t),ie={x0:-6.4,z0:-7.6,w:12.8,d:16,W:320,H:400},Pe={uTime:{value:0},uSun:{value:np},uSunCol:{value:ep(.9,.085,72,5.2/Math.PI,"\u30AD\u30FC(\u671D\u65E5)")},uWarm:{value:0},uShM:{value:new Yt},uShD:{value:null},uShC:{value:null},uPrR:{value:null},uPrG:{value:null},uPrB:{value:null},uN3:{value:null},uSn:{value:null},uEnv:{value:null},uEnvLod:{value:8},uSH:{value:Qu(3)},uFH:{value:null},uFLm:{value:null},uGm:{value:null},uOcc:{value:Qu(8,()=>new re(0,-50,0,.01))},uHer:{value:new re(0,0,0,.6)},uRip:{value:Qu(8,()=>new re(0,0,-99,0))},uLamp:{value:Qu(6,()=>new re(0,-50,0,0))},uFar:{value:0}},tf=`
precision highp float;precision highp int;precision highp sampler3D;precision highp samplerCube;precision highp sampler2DShadow;
uniform float uTime,uWarm,uEnvLod;uniform vec3 uSun,uSunCol;uniform mat4 uShM;uniform sampler2DShadow uShD;uniform sampler2D uShC,uSn;uniform sampler3D uPrR,uPrG,uPrB,uN3;uniform samplerCube uEnv;uniform vec4 uSH[3],uOcc[8],uLamp[6];
float sat(float x){return clamp(x,0.,1.);}float sq(float x){return x*x;}float lum(vec3 c){return dot(c,vec3(.25,.65,.10));}
vec4 n3(vec3 p){return texture(uN3,p);}float hash1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 hash33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
const vec3 G0=vec3(-5.0,.12,-6.6),G1=vec3(5.2,4.2,7.6),GN=vec3(20.,9.,24.);
/* \u6625\u304C\u9032\u3080\u307B\u3069\u3001\u7167\u308A\u8FD4\u3057\u306F\u96EA\u306E\u9752\u304B\u3089\u82B1\u3068\u82E5\u8349\u306E\u3042\u305F\u305F\u304B\u3055\u3078 */
vec3 warm(vec3 e){float l=lum(e);return mix(e,l*vec3(1.16,1.01,.86),uWarm*.62);}
vec3 irr(vec3 p,vec3 n){vec3 u=clamp((p-G0)/(G1-G0),0.,1.);u=(u*(GN-1.)+.5)/GN;vec4 r=texture(uPrR,u),g=texture(uPrG,u),b=texture(uPrB,u),k=vec4(1.,2.*n);return warm(max(vec3(dot(r,k),dot(g,k),dot(b,k)),vec3(r.x,g.x,b.x)*.12));}
/* \u4EBA\u7269\u306E\u74B0\u5883\u5149: \u80F8\u306E\u4F4D\u7F6E\u306E\u30D7\u30ED\u30FC\u30D6\u30921\u3064\u3060\u3051CPU\u3067\u8AAD\u3080 */
vec3 irrH(vec3 n){vec4 k=vec4(1.,2.*n);return warm(max(vec3(dot(uSH[0],k),dot(uSH[1],k),dot(uSH[2],k)),vec3(uSH[0].x,uSH[1].x,uSH[2].x)*.15));}
vec3 envR(vec3 p,vec3 d,float rough){vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,8.3),c=vec3(0.,1.7,.6);vec3 t=max((hi-p)/d,(lo-p)/d);float k=min(t.x,min(t.y,t.z));return warm(textureLod(uEnv,p+d*max(k,0.)-c,uEnvLod*(1.-sq(1.-rough))).rgb);}
float arch2(float u,float y,float w,float s,float c){if(y<s)return abs(u)-w;float R=w+c;return max(length(vec2(u+c,y-s))-R,length(vec2(u-c,y-s))-R);}
/* \u7A93\u306E\u5F62\u306B\u5165\u308B\u671D\u65E5\u3002\u9060\u3044\u307B\u3069\u7E01\u304C\u3084\u308F\u3089\u3050 */
float winMask(vec3 p){float t=(6.02-p.x)/uSun.x;if(t<0.)return 0.;vec3 q=p+uSun*t;float a=min(arch2(q.z+2.95,q.y,2.35,1.55,1.),arch2(q.z-3.05,q.y,2.35,1.55,1.)),pen=.09+.020*t,m=smoothstep(pen,-pen,a);if(m<=0.)return 0.;float ry=fract(q.y/.29),row=smoothstep(0.,.10+.05*t,min(ry,1.-ry));vec4 n=n3(vec3(q.z*.17,q.y*.42,.61));return m*(.60+.72*n.x)*mix(.86,1.,row);}
/* \u5F71: \u8D64\u7DD1\u9752=\u3055\u3048\u304E\u308B\u7269\u3092\u629C\u3051\u305F\u5149\u306E\u8272\uFF08\u6C37\u306F\u6C34\u8272\u3001\u307B\u304B\u306F\u9ED2\uFF09 */
vec3 shadow(vec3 p,float r){vec4 c=uShM*vec4(p,1.);vec3 q=c.xyz*.5+.5;if(q.x<.004||q.y<.004||q.x>.996||q.y>.996)return vec3(1.);q.z-=.0012;vec2 e=r/vec2(1536.,1024.);float s=texture(uShD,q)*.28+(texture(uShD,q+vec3(e.x,e.y*.4,0.))+texture(uShD,q+vec3(-e.x*.4,e.y,0.))+texture(uShD,q+vec3(-e.x,-e.y*.4,0.))+texture(uShD,q+vec3(e.x*.4,-e.y,0.)))*.18;return mix(texture(uShC,q.xy).rgb,vec3(1.),s);}
vec3 sunLight(vec3 p,float r){float m=winMask(p);if(m<=.002)return vec3(0.);return uSunCol*m*shadow(p,r);}
vec3 sunNoSh(vec3 p){return uSunCol*winMask(p);}
float occl(vec3 p,vec3 n){float o=1.;for(int i=0;i<8;i++){vec4 s=uOcc[i];vec3 d=s.xyz-p;float l2=dot(d,d),r2=s.w*s.w;if(l2>r2*30.)continue;float l=sqrt(l2);o*=1.-.60*r2/max(l2,r2)*sat(dot(n,d)/l*.8+.35);}return o;}
const vec3 SHADOWC=${Tt(.36,.09,285)};
vec3 aoTint(vec3 e,float ao){return e*mix(SHADOWC*(1.2+1.9*ao),vec3(1.),ao*.55+.45*ao*ao)*mix(vec3(.93,.95,1.16),vec3(1.),sat(lum(e)*.9));}
/* \u3072\u304B\u308A\u306E\u3057\u305A\u304F\u304C\u5468\u308A\u3092\u7167\u3089\u3059\u706F\u308A */
vec3 lamps(vec3 p,vec3 n){vec3 s=vec3(0.);for(int i=0;i<6;i++){vec4 l=uLamp[i];if(l.w<=0.)continue;vec3 d=l.xyz-p;float r2=dot(d,d);s+=l.w*sat(dot(n,d)/sqrt(r2+1e-4)*.7+.3)/(1.+r2*5.);}return s*${Tt(.88,.11,78,1.5)};}
float F_S(float f0,float c){return f0+(1.-f0)*pow(1.-c,5.);}
float specB(vec3 n,vec3 v,vec3 l,float rough){vec3 h=normalize(v+l);float a=rough*rough,a2=a*a,nh=sat(dot(n,h)),d=nh*nh*(a2-1.)+1.;return min(a2/(d*d)*.06*sat(dot(n,l)*4.),6.);}
/* \u5965\u3068\u624B\u524D\u306E\u5927\u7A93\u304C\u8F2A\u90ED\u3092\u7E01\u53D6\u308B\u5149 */
vec3 rimW(vec3 n,vec3 v){float k=smoothstep(-.35,.45,-dot(v,vec3(0.,0.,1.))*sign(n.z)*abs(n.z));return ${Tt(.95,.022,215)}*pow(1.-sat(dot(n,v)),2.6)*.9;}
`,zM=(s,t)=>s.replace(/void main\(\)/,"void shade_()")+`
uniform float uEnc;void main(){shade_();vec3 c=max(oC.rgb,vec3(0.));if(uEnc>.5)c=c/(1.+max(c.r,max(c.g,c.b)));oC.rgb=c;`+(t?"":"oC.a=min(1./gl_FragCoord.w/30.,1.);")+"}",gr={value:0};function rn(s){let t={};for(let e in Pe)t[e]=Pe[e];return t.uEnc=gr,Object.assign(t,s.uniforms||{}),new wn({glslVersion:Ps,uniforms:t,vertexShader:tf+(s.vs||""),fragmentShader:tf+`layout(location=0) out highp vec4 oC;
`+(s.raw?s.fs:zM(s.fs,s.transparent)),side:s.side??Xn,transparent:!!s.transparent,depthWrite:s.depthWrite??!s.transparent,...s.transparent?{blending:wl,blendEquation:Ni,blendSrc:s.add?ba:wa,blendDst:s.add?El:Ta,blendSrcAlpha:Tl,blendDstAlpha:ba}:{},defines:s.defines||{},polygonOffset:!!s.po,polygonOffsetFactor:s.po||0,polygonOffsetUnits:s.po||0})}var vr=(s,t,e,n=Ze)=>rn({raw:1,side:n,uniforms:t,vs:s,fs:`void main(){oC=vec4(${e?Tt(.8,.075,215,.82):Tt(.1,.03,285,.2)},1.);}`});function Mg(){let t=new Uint8Array(1048576),e=1234567,n=()=>((e=Math.imul(e^e>>>15,739982445)+2654435769|0)>>>0)/4294967296,i=o=>o*o*o*(o*(o*6-15)+10),r=o=>{let c=Float32Array.from({length:o**3},n),l=new Float32Array(64**3),h=0;for(let f=0;f<64;f++){let u=f/64*o,d=u|0,p=i(u-d),v=(d+1)%o;for(let m=0;m<64;m++){let g=m/64*o,y=g|0,A=i(g-y),_=(y+1)%o;for(let T=0;T<64;T++){let M=T/64*o,x=M|0,S=i(M-x),P=(x+1)%o,E=(H,J,F)=>c[(F*o+J)*o+H],N=E(x,y,d)*(1-S)+E(P,y,d)*S,k=E(x,_,d)*(1-S)+E(P,_,d)*S,D=E(x,y,v)*(1-S)+E(P,y,v)*S,V=E(x,_,v)*(1-S)+E(P,_,v)*S;l[h++]=(N*(1-A)+k*A)*(1-p)+(D*(1-A)+V*A)*p}}}return l};for(let o=0;o<4;o++){let c=new Float32Array(262144);for(let[f,u]of o==3?[[32,1]]:o==2?[[16,.5],[32,.5]]:[[4,.5],[8,.28],[16,.15],[32,.07]]){let d=r(f);for(let p=0;p<c.length;p++)c[p]+=d[p]*u}let l=9,h=-9;for(let f of c)f<l&&(l=f),f>h&&(h=f);for(let f=0;f<c.length;f++)t[f*4+o]=(c[f]-l)/(h-l)*255}let a=new mi(t,64,64,64);return a.wrapS=a.wrapT=a.wrapR=Xi,a.minFilter=Yn,a.magFilter=Ae,a.generateMipmaps=!0,a.needsUpdate=!0,a}function Sg(){let t=new Float32Array(262144),e=777,n=()=>((e=Math.imul(e^e>>>15,739982445)+2654435769|0)>>>0)/4294967296,i=h=>h*h*(3-2*h);for(let[h,f]of[[6,.9],[13,.75],[29,.55],[61,.4],[127,.3],[256,.2]]){let u=Float32Array.from({length:h*h},n);for(let d=0;d<512;d++){let p=d/512*h,v=p|0,m=i(p-v),g=(v+1)%h;for(let y=0;y<512;y++){let A=y/512*h,_=A|0,T=i(A-_),M=(_+1)%h;t[d*512+y]+=f/h*6*((u[v*h+_]*(1-T)+u[v*h+M]*T)*(1-m)+(u[g*h+_]*(1-T)+u[g*h+M]*T)*m)}}}let r=new Uint8Array(512*512*4),a=(h,f)=>t[(f+512)%512*512+(h+512)%512],o=1e9,c=-1e9;for(let h of t)h<o&&(o=h),h>c&&(c=h);for(let h=0;h<512;h++)for(let f=0;f<512;f++){let u=(h*512+f)*4,d=26;r[u]=Math.max(0,Math.min(255,128+(a(f-1,h)-a(f+1,h))*d*127)),r[u+1]=Math.max(0,Math.min(255,128+(a(f,h-1)-a(f,h+1))*d*127)),r[u+2]=(a(f,h)-o)/(c-o)*255,r[u+3]=n()*255}let l=new Xe(r,512,512);return l.wrapS=l.wrapT=Xi,l.minFilter=Yn,l.magFilter=Ae,l.generateMipmaps=!0,l.anisotropy=4,l.needsUpdate=!0,l}var ip=(s,t,e,n=je)=>{let i=new Xe(s,t,e,n,sn);return i.minFilter=i.magFilter=Ae,i.needsUpdate=!0,i},bg=s=>()=>((s=Math.imul(s^s>>>15,739982445)+2654435769|0)>>>0)/4294967296,ka=(s,t=0,e=1)=>Math.max(t,Math.min(e,s)),xc=(s,t,e)=>(e=ka((e-s)/(t-s)),e*e*(3-2*e));var Zn=Uint8Array,Va=Uint16Array,kM=Int32Array,wg=new Zn([0,0,0,0,0,0,0,0,1,1,1,1,2,2,2,2,3,3,3,3,4,4,4,4,5,5,5,5,0,0,0,0]),Tg=new Zn([0,0,0,0,1,1,2,2,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,0,0]),VM=new Zn([16,17,18,0,8,7,9,6,10,5,11,4,12,3,13,2,14,1,15]),Eg=function(s,t){for(var e=new Va(31),n=0;n<31;++n)e[n]=t+=1<<s[n-1];for(var i=new kM(e[30]),n=1;n<30;++n)for(var r=e[n];r<e[n+1];++r)i[r]=r-e[n]<<5|n;return{b:e,r:i}},Cg=Eg(wg,2),Rg=Cg.b,GM=Cg.r;Rg[28]=258,GM[258]=28;var Pg=Eg(Tg,0),HM=Pg.b,SS=Pg.r,ap=new Va(32768);for(Ie=0;Ie<32768;++Ie)ns=(Ie&43690)>>1|(Ie&21845)<<1,ns=(ns&52428)>>2|(ns&13107)<<2,ns=(ns&61680)>>4|(ns&3855)<<4,ap[Ie]=((ns&65280)>>8|(ns&255)<<8)>>1;var ns,Ie,_c=(function(s,t,e){for(var n=s.length,i=0,r=new Va(t);i<n;++i)s[i]&&++r[s[i]-1];var a=new Va(t);for(i=1;i<t;++i)a[i]=a[i-1]+r[i-1]<<1;var o;if(e){o=new Va(1<<t);var c=15-t;for(i=0;i<n;++i)if(s[i])for(var l=i<<4|s[i],h=t-s[i],f=a[s[i]-1]++<<h,u=f|(1<<h)-1;f<=u;++f)o[ap[f]>>c]=l}else for(o=new Va(n),i=0;i<n;++i)s[i]&&(o[i]=ap[a[s[i]-1]++]>>15-s[i]);return o}),yc=new Zn(288);for(Ie=0;Ie<144;++Ie)yc[Ie]=8;var Ie;for(Ie=144;Ie<256;++Ie)yc[Ie]=9;var Ie;for(Ie=256;Ie<280;++Ie)yc[Ie]=7;var Ie;for(Ie=280;Ie<288;++Ie)yc[Ie]=8;var Ie,Ig=new Zn(32);for(Ie=0;Ie<32;++Ie)Ig[Ie]=5;var Ie;var jM=_c(yc,9,1);var WM=_c(Ig,5,1),sp=function(s){for(var t=s[0],e=1;e<s.length;++e)s[e]>t&&(t=s[e]);return t},yi=function(s,t,e){var n=t/8|0;return(s[n]|s[n+1]<<8)>>(t&7)&e},rp=function(s,t){var e=t/8|0;return(s[e]|s[e+1]<<8|s[e+2]<<16)>>(t&7)},qM=function(s){return(s+7)/8|0},XM=function(s,t,e){return(t==null||t<0)&&(t=0),(e==null||e>s.length)&&(e=s.length),new Zn(s.subarray(t,e))};var $M=["unexpected EOF","invalid block type","invalid length/literal","invalid distance","stream finished","no stream handler",,"no callback","invalid UTF-8 data","invalid extra field","date not in range 1980-2099","filename too long","stream finishing","invalid zip data","comment too long"],Ai=function(s,t,e){var n=new Error(t||$M[s]);if(n.code=s,Error.captureStackTrace&&Error.captureStackTrace(n,Ai),!e)throw n;return n},YM=function(s,t,e,n){var i=s.length,r=n?n.length:0,a=i*8,o=!e,c=t.i,l=o||c!=2,h=t.f||0,f=t.p||0,u=t.b||0,d=t.l,p=t.d,v=t.m,m=t.n;if(!i||h&&!d)return o?new Zn(0):e.subarray(0,t.b||0);o&&(e=new Zn(i*3));var g=function(pt){var kt=e.length;if(pt>kt){var Jt=new Zn(Math.max(kt*2,pt));Jt.set(e),e=Jt}};do{if(!d){h=yi(s,f,1);var y=yi(s,f+1,3);if(f+=3,y)if(y==1)d=jM,p=WM,v=9,m=5;else if(y==2){var M=yi(s,f,31)+257,x=yi(s,f+10,15)+4,S=M+yi(s,f+5,31)+1;f+=14;for(var P=new Zn(S),E=new Zn(19),N=0;N<x;++N)E[VM[N]]=yi(s,f+N*3,7);f+=x*3;for(var k=sp(E),D=(1<<k)-1,V=_c(E,k,1),N=0;N<S;){var H=V[yi(s,f,D)];f+=H&15;var A=H>>4;if(A<16)P[N++]=A;else{var J=0,F=0;for(A==16?(F=3+yi(s,f,3),f+=2,J=P[N-1]):A==17?(F=3+yi(s,f,7),f+=3):A==18&&(F=11+yi(s,f,127),f+=7);F--;)P[N++]=J}}var K=P.subarray(0,M),j=P.subarray(M);v=sp(K),m=sp(j),d=_c(K,v,1),p=_c(j,m,1)}else Ai(1);else{var A=qM(f)+4,_=s[A-4]|s[A-3]<<8,T=A+_;if(T>i){c&&Ai(0);break}l&&g(u+_),e.set(s.subarray(A,Math.min(T,A+e.length-u)),u),t.b=u+=_,t.p=f=T*8,t.f=h;continue}if(f>a){c&&Ai(0);break}}l&&g(u+131072);for(var B=(1<<v)-1,q=(1<<m)-1,W=f;;W=f){var J=d[rp(s,f)&B],rt=J>>4;if(f+=J&15,f>a){c&&Ai(0);break}if(J||Ai(2),rt<256)e[u++]=rt;else if(rt==256){W=f,d=null;break}else{var O=rt-254;if(rt>264){var N=rt-257,st=wg[N];O=yi(s,f,(1<<st)-1)+Rg[N],f+=st}var ht=p[rp(s,f)&q],Lt=ht>>4;ht||Ai(3),f+=ht&15;var j=HM[Lt];if(Lt>3){var st=Tg[Lt];j+=rp(s,f)&(1<<st)-1,f+=st}if(f>a){c&&Ai(0);break}l&&g(u+131072);var mt=u+O;if(u<j){var Nt=r-j,ue=Math.min(j,mt);for(Nt+u<0&&Ai(3);u<ue;++u)e[u]=n[Nt+u]}for(;u<mt;++u)e[u]=e[u-j]}}t.l=d,t.p=W,t.b=u,t.f=h,d&&(h=1,t.m=v,t.d=p,t.n=m)}while(!h&&(l||u<e.length));return u!=e.length&&o?XM(e,0,u):e.subarray(0,u)};var ZM=new Zn(0);var JM=function(s){(s[0]!=31||s[1]!=139||s[2]!=8)&&Ai(6,"invalid gzip data");var t=s[3],e=10;t&4&&(e+=(s[10]|s[11]<<8)+2);for(var n=(t>>3&1)+(t>>4&1);n>0;n-=!s[e++]);return e+(t&2)},KM=function(s){var t=s.length;return(s[t-4]|s[t-3]<<8|s[t-2]<<16|s[t-1]<<24)>>>0};function Lg(s,t){var e=JM(s),n=s.length-e-8,i=KM(s);return(n<0||i>n*1032)&&Ai(6,"invalid gzip data"),YM(s.subarray(e,-8),{i:2},t&&t.out||new Zn(i),t&&t.dictionary)}var QM=typeof TextDecoder<"u"&&new TextDecoder,tS=0;try{QM.decode(ZM,{stream:!0}),tS=1}catch{}var eS={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,i2:Int16Array,u4:Uint32Array,f4:Float32Array},nS=s=>{let t=atob(s),e=t.length,n=new Uint8Array(e);for(let i=0;i<e;i++)n[i]=t.charCodeAt(i);return n};async function op(s){(!window.__PACK||!window.__PACK[s])&&await new Promise((o,c)=>{let l=document.createElement("script");l.src=`data/${s}.js`,l.onload=o,l.onerror=()=>c(new Error("\u8CC7\u7523\u3092\u8AAD\u3081\u307E\u305B\u3093: "+s)),document.head.append(l)});let t=nS(window.__PACK[s]);window.__PACK[s]=null;let e;typeof DecompressionStream<"u"?e=new Uint8Array(await new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()):e=Lg(t);let n=new DataView(e.buffer,e.byteOffset).getUint32(0,!0),i=JSON.parse(new TextDecoder().decode(e.subarray(4,4+n))),r=4+n,a={h:i,has:o=>o in i};return a.arr=o=>{let c=i[o];if(!c)throw new Error("asset "+o);let l=eS[c.t],h=c.n*c.c,f=l.BYTES_PER_ELEMENT,u=e.subarray(r+c.o,r+c.o+c.l);if(c.f!=="dz")return new l(u.slice().buffer);let d=new l(h),p=c.c;for(let v=0;v<h;v++){let m=u[v];f>1&&(m|=u[v+h]<<8),f>2&&(m=(m|u[v+2*h]<<16|u[v+3*h]<<24)>>>0);let g=m>>>1^-(m&1);d[v]=v<p?g:d[v-p]+g}return d},a.f32=o=>{let c=i[o],l=a.arr(o),h=new Float32Array(l.length);if(c.lo)for(let f=0;f<l.length;f++){let u=f%c.c;h[f]=c.lo[u]+l[f]/c.q*c.ex[u]}else if(c.q)for(let f=0;f<l.length;f++)h[f]=l[f]/c.q;else h.set(l);return h},a.geo=(o,c={})=>{let l=new ae;l.setAttribute("position",new se(a.f32(o+".p"),3)),i[o+".n"]&&l.setAttribute("normal",new se(a.arr(o+".n"),3,!0));for(let f in c){let u=i[o+"."+f];u&&l.setAttribute(c[f],new se(a.f32(o+"."+f),u.c))}let h=a.arr(o+".i");return l.setIndex(new se(l.attributes.position.count<65536?new Uint16Array(h):h,1)),l},a}var Ng=`
uniform float uGlow;
vec3 iceShade(vec3 p,vec3 q,vec3 n,vec3 gn,vec3 v,vec3 E,float ao,float th,float fr,float cv,float glow){
 float nv=sat(abs(dot(n,v))),F=F_S(.045,nv);vec3 r=reflect(-v,n),t=refract(-v,n,.77);
 vec4 c1=n3((q+t*th*.55)*1.35),c2=n3((q+t*th*.22)*vec3(5.3,3.1,5.3));float veil=smoothstep(.42,.80,c1.x*.62+c2.y*.42),crk=smoothstep(.035,.0,abs(c1.y-.5))*smoothstep(.45,.75,c2.z);
 vec3 ab=exp(-th*vec3(2.35,.50,.30)),bk=envR(p,normalize(t+(c2.xyz-.5)*.35),.30)*mix(.62,1.,ao);
 vec3 sl=sunNoSh(p),in_=E*mix(${Tt(.7,.085,212)},${Tt(.93,.028,215)},veil*.75+fr*.25);
 vec3 c=mix(bk*ab*${Tt(.95,.03,200,1.12)},in_*1.05,sat(.26+.42*veil+.50*fr));
 c+=sl*(.10+.22*veil+.40*fr*sat(dot(n,uSun)*.7+.3))*mix(ab,vec3(1.),.5);                          /* \u671D\u65E5\u304C\u4E2D\u3067\u6563\u308B */
 c+=crk*(E*.5+sl*.22)*.55;
 c+=envR(p,r,mix(.05,.45,fr))*F*mix(1.,.45,fr)*(.35+.65*ao);
 c+=uSunCol*winMask(p)*specB(n,v,uSun,mix(.16,.5,fr))*.8;
 c+=${Tt(.96,.02,205)}*max(cv,0.)*(.18+.5*lum(E))*(.4+.6*nv);                                     /* \u7A1C\u7DDA\u306E\u5149 */
 float gl=max(glow,uGlow*.35);c+=${Tt(.86,.115,76)}*gl*(.30+.70*veil+.5*(1.-nv))*exp(-th*.4);
 return c;}
`;var Dg=[];function Fg(s){let t={group:new fn,shadow:[],glow:{value:0},wins:[],hit:{uWH:{value:new re(0,0,0,0)}}},n=rn({uniforms:t.hit,vs:"in vec4 aL;out vec3 vP,vN;out vec4 vL;void main(){vP=position;vN=normal;vL=aL*aL;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fs:`uniform vec4 uWH;in vec3 vP,vN;in vec4 vL;void main(){
 vec3 gn=normalize(vN),v=cameraPosition-vP;float d=length(v);v/=d;if(dot(gn,v)<0.)gn=-gn;
 vec4 a=n3(vP*.55),b=n3(vP*vec3(2.6,4.1,2.6)+a.xyz*.5),c=n3(vP*vec3(9.,15.,9.));float f1=smoothstep(16.,4.,d),f2=smoothstep(6.,1.2,d);
 vec3 dn=(b.xyz-.5)*.34*f1+(c.xyz-.5)*.38*f2;vec3 n=normalize(gn+dn-gn*dot(gn,dn));
 float ao=vL.a;vec3 E=aoTint(warm(vL.rgb),ao)*(1.+1.15*dot(n-gn,normalize(vec3(.72,.62,-.30))));
 vec3 alb=mix(${Tt(.905,.026,236)},${Tt(.965,.012,95)},.35+.5*a.y);alb*=.95+.10*b.w;
 vec3 sl=sunLight(vP+gn*.02,3.);float nl=dot(n,uSun);vec3 cc=alb*(E+sl*sat(nl*.85+.15)+lamps(vP,n)*.8);
 cc+=${Tt(.72,.085,218)}*sat(1.-ao)*lum(E)*.10;                                                   /* \u5965\u307E\u3063\u305F\u96EA\u306E\u3001\u900F\u3051\u305F\u9752 */
 float h=length(vP-uWH.xyz);cc+=${Tt(.86,.11,78)}*uWH.w*exp(-h*h*5.)*(.5+b.x);
 {vec3 q=vP*70.,i=floor(q),z=hash33(i);if(z.x>.972){vec3 m=normalize(gn+(z-.5)*1.5);float s=pow(sat(dot(m,normalize(v+uSun))),90.)+.35*pow(sat(dot(m,normalize(v+vec3(0.,.4,-.9)))),60.);cc+=(sl*3.+E*2.2)*s*smoothstep(.34,.10,length(fract(q)-.5))*smoothstep(7.,2.,d);}}
 cc+=rimW(n,v)*.10*ao;oC=vec4(cc,1.);}`}),i="in vec4 aL;in float aE;out vec3 vP,vN;out vec4 vL;out float vE;void main(){vP=position;vN=normal;vL=aL*aL;vE=aE;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",r=u=>rn({uniforms:{uGlow:t.glow,...t.hit},vs:i,fs:Ng+`uniform vec4 uWH;in vec3 vP,vN;in vec4 vL;in float vE;void main(){
 vec3 gn=normalize(vN),v=cameraPosition-vP;float d=length(v);v/=d;vec4 a=n3(vP*vec3(1.7,.55,1.7)),b=n3(vP*vec3(7.,2.3,7.));float f=smoothstep(9.,2.,d);
 vec3 n=normalize(gn+(a.xyz-.5)*.16+(b.xyz-.5)*.22*f);float ao=vL.a;vec3 E=aoTint(warm(vL.rgb),ao);
 float fr=smoothstep(.55,.85,b.w*.5+a.w*.6)*.55+smoothstep(.45,.0,vP.y)*.55;                         /* \u6839\u5143\u3068\u6240\u3005\u306B\u971C */
 ${u?"float th=.55+.35*a.x,cv=0.;":"float th=.16+.12*a.x,cv=max(0.,vE-.62)*1.3;fr*=.7;"}
 vec3 c=iceShade(vP,vP,n,gn,v,E,ao,th,sat(fr),cv,0.);vec3 sl=sunLight(vP+gn*.02,3.);c+=sl*sat(dot(n,uSun))*.28*(.4+fr);c+=lamps(vP,n)*.25;
 float h=length(vP-uWH.xyz);c+=${Tt(.86,.11,78)}*uWH.w*exp(-h*h*3.)*(.6+b.x)*1.4;oC=vec4(c,1.);}`}),a={l:"aL",e:"aE",a:"aId"},o=(u,d,p)=>{let v=s.geo(u,a);!v.attributes.aE&&d!==n&&v.setAttribute("aE",new se(new Float32Array(v.attributes.position.count),1)),u=="arcade",v.computeBoundingSphere(),v.computeBoundingBox();let m=new ve(v,d);return m.name=u,t.group.add(m),m.matrixAutoUpdate=!1,m};for(let u of["wBack","wFront","wLeft","wRight","wCeil","caps","capsF","knots","knotsF"])o(u,n);let c=r(0),l=o("arcade",c),h=o("pillars",r(1));c.side=Xn;let f=rn({uniforms:{uWarmW:{value:0},uTap:{value:new re(0,0,-9,-1)}},vs:"in vec4 aW;out vec3 vP,vN;out vec4 vW;void main(){vP=position;vN=normal;vW=aW;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",fs:`uniform vec4 uTap;in vec3 vP,vN;in vec4 vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float w=floor(vW.w+.02);bool sd=w<1.5;vec2 q=sd?vP.zy:vP.xy;
 vec4 a=n3(vec3(q*vec2(.9,1.6)+vW.x*7.3,vW.x)),b=n3(vec3(q*vec2(5.,8.),vW.x*3.)),c=n3(vec3(q*.21,.4));
 vec3 dir=-v;float s=sat(dot(dir,uSun));vec3 L=sd?${Tt(.9,.038,236,2.1)}*.8+${Tt(.9,.07,74,2)}*(.55*s*s*s+1.1*pow(s,14.)):w<2.5?${Tt(.905,.046,236,2.15)}:${Tt(.86,.046,250,1.12)};
 L=mix(L,L*vec3(1.13,1.,.86),uWarm*.5);
 float e=max(abs(vW.y),abs(vW.z)),rim=smoothstep(.80,1.,e),bub=smoothstep(.62,.85,b.x*.5+a.y*.55);                   /* \u308C\u3093\u304C\u306E\u7E01\u3068\u6C17\u6CE1 */
 vec3 cc=L*(.56+.50*a.x+.20*c.x)*mix(vec3(1.),${Tt(.9,.05,222)},.35+.35*rim);cc*=1.-.30*rim;cc+=L*bub*.22;cc+=L*pow(1.-sat(dot(n,v)),2.)*.25;
 cc+=envR(vP,reflect(-v,n),.1)*.05;float d=length(vP-uTap.xyz),t=uTime-uTap.w;if(uTap.w>0.&&t<3.)cc+=${Tt(.9,.1,80)}*exp(-sq((d-t*2.2)*2.4))*exp(-t*1.3)*2.2;oC=vec4(cc,1.);}`});{let u=s.geo("windows",{a:"aW"}),d=new ve(u,f);d.name="windows",d.frustumCulled=!1,t.group.add(d),t.win=d,t.winU=f.uniforms}for(let u of[h,l]){let d=new ve(u.geometry,vr("void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",{},1));d.frustumCulled=!1,t.shadow.push(d)}for(let u of["caps","capsF"]){let d=new ve(t.group.children.find(p=>p.name==u).geometry,vr("void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}",{},0));d.frustumCulled=!1,t.shadow.push(d)}t.pil=h,t.arc=l;{let u=h.geometry.attributes.position.array,d=h.geometry.attributes.aId.array,p={};for(let v=0;v<d.length;v++){let m=p[d[v]|0]||=[9,-9,9,-9,0,0],g=u[v*3],y=u[v*3+2];u[v*3+1]<1.8&&(m[0]=Math.min(m[0],g),m[1]=Math.max(m[1],g),m[2]=Math.min(m[2],y),m[3]=Math.max(m[3],y))}for(let v in p){let m=p[v];Dg.push({id:+v,x:(m[0]+m[1])/2,z:(m[2]+m[3])/2,r:Math.max(m[1]-m[0],m[3]-m[2])/2})}t.pilB=Dg}return t}var Ga=[{n:"lily",x:2.7,z:-1.25,ry:.3,R:.6,H:1.15,by:.2,need:3,lim:2,tr:.62},{n:"swan",x:-2.7,z:-1.45,ry:Math.PI+.42,R:.62,H:1.6,by:.58,need:5,lim:2.7,tr:.7},{n:"unicorn",x:.1,z:-3.55,ry:.22,R:1.12,H:2.2,by:.62,need:7,lim:99,tr:1.05}],ef=[-.25,.95,1.05,.52],Ug=[2.7,-1.25,.74,.7],iS=[[[2.55,-.95],[2.2,-.45],[2.05,0],[1.35,.25],[.95,.8],[.25,.95]],[[-2.55,-1.1],[-2.25,-.85],[-1.95,-.15],[-1.35,.1],[-1,.7],[-.55,.9]],[[.1,-2.75],[.45,-2],[.05,-1.2],[.18,-.35],[-.1,.55]],[[-.25,1.2],[.05,1.9],[-.25,2.6],[.1,3.5]]],sS=(s,t,e,n)=>{let i=n[0]-e[0],r=n[1]-e[1],a=Math.max(0,Math.min(1,((s-e[0])*i+(t-e[1])*r)/(i*i+r*r)));return Math.hypot(s-e[0]-i*a,t-e[1]-r*a)},Og=(s,t,e)=>{let n=9,i=iS[e];for(let r=0;r<i.length-1;r++)n=Math.min(n,sS(s,t,i[r],i[r+1]));return n},lp=(s,t,e)=>Math.hypot((s-e[0])/e[2],(t-e[1])/e[3]);var xn=192,is=240,nf=ts.toHalfFloat,kS=ts.fromHalfFloat,Bg=(s,t)=>.016*Math.min(Math.hypot(s-ef[0],t-ef[1]),4)-.034;function zg(s){let t=ie.W,e=ie.H,n=s.f32("floor.h"),i=s.arr("floor.l"),r=new Float32Array(t*e),a={group:new fn,t:[0,0,0],on:[0,0,0],ripN:0},o=(()=>{let B=bg(91),q=Float32Array.from({length:1681},B);return(W,rt)=>{W=(W+9)*1.9,rt=(rt+9)*1.9;let O=W|0,st=rt|0,ht=W-O,Lt=rt-st,mt=(ue,pt)=>q[pt%41*41+ue%41],Nt=ue=>ue*ue*(3-2*ue);return(mt(O,st)*(1-Nt(ht))+mt(O+1,st)*Nt(ht))*(1-Nt(Lt))+(mt(O,st+1)*(1-Nt(ht))+mt(O+1,st+1)*Nt(ht))*Nt(Lt)}})(),c=(B,q)=>{let W=(o(B*2.2,q*2.2)-.5)*.1,rt=9;for(let st=0;st<4;st++)rt=Math.min(rt,Og(B,q,st)+W);let O=Math.min(lp(B,q,ef)+W*1.3,lp(B,q,Ug)+W);return Math.max(1-xc(.09,.27,rt),1-xc(.8,1.12,O))};for(let B=0;B<e;B++)for(let q=0;q<t;q++){let W=ie.x0+ie.w*q/(t-1),rt=ie.z0+ie.d*B/(e-1),O=B*t+q;if(Math.abs(W)>4.2||rt<-4||rt>4.2)continue;let st=c(W,rt);if(r[O]=st,st>0){let ht=xc(0,.45,st);n[O]=n[O]*(1-ht)+ht*(Bg(W,rt)+.014-.062*st)}}let l=new Uint16Array(t*e*4),h=(B,q)=>n[Math.max(0,Math.min(e-1,q))*t+Math.max(0,Math.min(t-1,B))],f=ie.w/(t-1),u=ie.d/(e-1);for(let B=0;B<e;B++)for(let q=0;q<t;q++){let W=B*t+q,rt=(h(q-1,B)-h(q+1,B))/(2*f),O=(h(q,B-1)-h(q,B+1))/(2*u);l[W*4]=nf(n[W]),l[W*4+1]=nf(rt),l[W*4+2]=nf(O),l[W*4+3]=nf(r[W])}Pe.uFH.value=ip(l,t,e),Pe.uFLm.value=ip(i,t,e);let d=xn*is,p=new Uint8Array(d*4),v=new Xe(p,xn,is);v.minFilter=v.magFilter=Ae,v.needsUpdate=!0,Pe.uGm.value=v,a.gm=p;let m=B=>ie.x0+ie.w*(B%xn+.5)/xn,g=B=>ie.z0+ie.d*((B/xn|0)+.5)/is,y=new Float32Array(d),A=new Float32Array(d),_=[],T=new Float32Array(d),M=new Float32Array(d),x=new Float32Array(d),S=new Float32Array(d),P=new Float32Array(d);for(let B=0;B<d;B++){let q=m(B),W=g(B);y[B]=c(q,W),A[B]=Math.min(1,Math.max(0,Math.min(5-Math.abs(q),W+6.9,7-W)/.9))}let E=(B,q)=>Math.max(0,Math.min(is-1,(q-ie.z0)/ie.d*is|0))*xn+Math.max(0,Math.min(xn-1,(B-ie.x0)/ie.w*xn|0));for(let B of Ga){let q=new Float32Array(d).fill(1e9),W=Array.from({length:900},()=>[]),rt=E(B.x,B.z),O=.02;q[rt]=0,W[0].push(rt);let st=ie.w/xn;for(let ht=0;ht<W.length;ht++)for(let Lt=0;Lt<W[ht].length;Lt++){let mt=W[ht][Lt];if(q[mt]<ht*O-1e-6)continue;let Nt=mt%xn,ue=mt/xn|0;for(let pt=0;pt<8;pt++){let kt=Nt+[1,-1,0,0,1,1,-1,-1][pt],Jt=ue+[0,0,1,-1,1,-1,1,-1][pt];if(kt<0||Jt<0||kt>=xn||Jt>=is)continue;let et=Jt*xn+kt,gt=q[mt]+st*(pt<4?1:1.414)*(y[et]>.4?.42:1+.8*o(m(et)*.8,g(et)*.8));if(gt<q[et]-1e-4){q[et]=gt;let dt=Math.min(W.length-1,gt/O|0);W[Math.max(dt,ht)].push(et)}}}_.push(q)}a.Tk=_,a.cell=E,a.R=T,a.S=M,a.Wt=x,a.flow=B=>{a.on[B]||(a.on[B]=1,a.t[B]=0)};let N=(B,q,W,rt,O)=>{let st=Math.max(0,(q-rt-ie.x0)/ie.w*xn|0),ht=Math.min(xn-1,(q+rt-ie.x0)/ie.w*xn|0),Lt=Math.max(0,(W-rt-ie.z0)/ie.d*is|0),mt=Math.min(is-1,(W+rt-ie.z0)/ie.d*is|0);for(let Nt=Lt;Nt<=mt;Nt++)for(let ue=st;ue<=ht;ue++){let pt=Nt*xn+ue,kt=Math.hypot(m(pt)-q,g(pt)-W)/rt;kt<1&&(B[pt]=Math.max(B[pt],O*Math.min(1,(1-kt)*1.8)))}};a.bloomAt=(B,q,W,rt=1)=>N(M,B,q,W,rt),a.glowAt=(B,q,W,rt=1)=>N(S,B,q,W,rt),a.trailAt=(B,q,W,rt=1)=>N(P,B,q,W,rt),a.ripple=(B,q,W=1)=>{Pe.uRip.value[a.ripN++%8].set(B,q,Pe.uTime.value,W)},a.at=(B,q,W)=>B[E(q,W)],a.wet=(B,q)=>x[E(B,q)]*y[E(B,q)],a.spring=0;let k=0;a.step=(B,q)=>{for(let pt=0;pt<3;pt++)a.on[pt]&&(a.t[pt]+=B);if(k+=B,k<1/15&&!q)return;let W=Math.min(k,.2);k=0;let rt=0,O=0,st=1-Math.exp(-W*1.5),ht=1-Math.exp(-W*2.2),Lt=Math.exp(-W*1.25),mt=W*.016,Nt=Ga.map((pt,kt)=>a.on[kt]?Math.min(pt.lim,.15+a.t[kt]*.36):-9),ue=Ga.map((pt,kt)=>a.on[kt]?a.t[kt]*.4:-9);for(let pt=0;pt<d;pt++){let kt=M[pt],Jt=0;for(let gt=0;gt<3;gt++){if(Nt[gt]<0)continue;let dt=_[gt][pt];kt=Math.max(kt,ka((Nt[gt]-dt)/.55)),y[pt]>.02&&(Jt=Math.max(Jt,ka((ue[gt]-dt)/.25)))}kt*=A[pt],kt>T[pt]&&(T[pt]+=(kt-T[pt])*st),Jt>x[pt]&&(x[pt]+=(Jt-x[pt])*ht),S[pt]*=Lt,P[pt]>0&&(P[pt]=Math.max(0,P[pt]-mt)),A[pt]>.5&&(O++,rt+=T[pt]);let et=pt*4;p[et]=T[pt]*255,p[et+1]=x[pt]*255,p[et+2]=S[pt]*255,p[et+3]=P[pt]*255}a.spring=rt/O,v.needsUpdate=!0},a.floorAt=(B,q)=>{let W=ka((B-ie.x0)/ie.w)*(t-1),rt=ka((q-ie.z0)/ie.d)*(e-1),O=Math.min(t-2,W|0),st=Math.min(e-2,rt|0),ht=W-O,Lt=rt-st;return(h(O,st)*(1-ht)+h(O+1,st)*ht)*(1-Lt)+(h(O,st+1)*(1-ht)+h(O+1,st+1)*ht)*Lt-.022*xc(.3,.7,T[E(B,q)])},a.reset=()=>{for(let B of[T,M,x,S,P])B.fill(0);a.on.fill(0),a.t.fill(0),a.step(1,1)};let D=`uniform sampler2D uFH,uFLm,uGm;vec2 fuv(vec2 p){return ((p-vec2(${ie.x0.toFixed(1)},${ie.z0.toFixed(1)}))/vec2(${ie.w.toFixed(1)},${ie.d.toFixed(1)})*vec2(${t-1}.,${e-1}.)+.5)/vec2(${t}.,${e}.);}vec2 guv(vec2 p){return (p-vec2(${ie.x0.toFixed(1)},${ie.z0.toFixed(1)}))/vec2(${ie.w.toFixed(1)},${ie.d.toFixed(1)});}float gTh(float R,vec2 p){vec4 a=n3(vec3(p*.62,.3)),b=n3(vec3(p*2.7,.7));float n=a.x*.55+b.y*.45;return smoothstep(.40,.60,R+(n-.5)*.95*(1.-abs(2.*R-1.)));}`;a.UV=D;let V=new Pi(ie.w,ie.d,150,188);V.rotateX(-Math.PI/2),V.translate(ie.x0+ie.w/2,0,ie.z0+ie.d/2);let H=rn({vs:D+"out vec3 vP;void main(){vP=position;float h=textureLod(uFH,fuv(position.xz),0.).r,R=textureLod(uGm,guv(position.xz),0.).r;vP.y=h-.022*smoothstep(.3,.7,R);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}",fs:D+`uniform sampler2D uSn_;in vec3 vP;void main(){
 vec2 p=vP.xz;vec4 H=texture(uFH,fuv(p)),L=texture(uFLm,fuv(p)),g=texture(uGm,guv(p));vec3 v=cameraPosition-vP;float d=length(v);v/=d;
 float f1=smoothstep(11.,2.,d),f2=smoothstep(5.,1.,d);vec4 s1=texture(uSn,p*.83),s2=texture(uSn,mat2(.8,.6,-.6,.8)*p*.21);vec4 ns=n3(vec3(p*.62,.3)),n2=n3(vec3(p*2.7,.7)),nf=n3(vec3(p*11.,.2));
 float R=g.r,th=smoothstep(.40,.60,R+(ns.x*.55+n2.y*.45-.5)*.95*(1.-abs(2.*R-1.))),slush=smoothstep(.10,.42,R)*(1.-th),wet=g.g*smoothstep(.15,.6,H.a);
 /* \u6B69\u3044\u305F\u8DE1: \u88FE\u304C\u306A\u3067\u305F\u3001\u3084\u308F\u3089\u304B\u306A\u304F\u307C\u307F */
 float tr=g.a*(1.-th);vec2 e_=vec2(1.4/192.,1.4/240.);vec2 dt_=vec2(texture(uGm,guv(p)+vec2(e_.x,0.)).a-texture(uGm,guv(p)-vec2(e_.x,0.)).a,texture(uGm,guv(p)+vec2(0.,e_.y)).a-texture(uGm,guv(p)-vec2(0.,e_.y)).a);
 vec2 bump=(s1.xy-.5)*1.05*f1*(1.-.55*tr)+(s2.xy-.5)*.75+(s1.zw-.5)*.0+(nf.xy-.5)*.30*f2;
 vec3 n=normalize(vec3(H.y,1.,H.z)+vec3(bump.x,0.,bump.y)*mix(1.,.55,slush)*(1.-.35*th)+vec3(dt_.x,0.,dt_.y)*.42*(1.-th));
 float ao=L.a*occl(vP+vec3(0.,.02,0.),vec3(0.,1.,0.));vec3 E=aoTint(warm(L.rgb),ao)*(1.+1.0*dot(n-vec3(0.,1.,0.),normalize(vec3(.75,.55,-.28))));vec3 sl=sunLight(vP+vec3(0.,.02,0.),2.6);
 vec3 snow=mix(${Tt(.915,.022,238)},${Tt(.968,.012,92)},.45+.45*s1.z);snow=mix(snow,snow*${Tt(.84,.045,226)}*1.45,slush*.8+tr*.10);
 float mo=n2.x*.55+nf.z*.45;vec3 mos=mix(${Tt(.47,.08,138)},${Tt(.71,.125,122)},smoothstep(.22,.80,mo));mos=mix(mos,${Tt(.8,.135,112)},smoothstep(.62,.85,ns.z)*.45);mos=mix(mos,${Tt(.44,.04,66)},smoothstep(.62,.80,n2.w)*.55);mos*=.72+.62*nf.w;
 mos=mix(mos,${Tt(.5,.035,95)}*(.7+.6*nf.x),wet);                                              /* \u6C34\u306E\u5E95\u306F\u5C0F\u77F3\u3068\u7802 */
 vec3 alb=mix(snow,mos,th);float eg=th*(1.-th)*4.;float nl=dot(n,uSun);
 vec3 c=alb*(E*(1.-.42*eg*step(.5,th))+sl*(sat(nl*1.35+.05)*mix(1.55,1.75,th))+lamps(vP,n));
 c+=${Tt(.8,.075,220)}*sat(1.-ao)*lum(E)*.10*(1.-th);c+=(E*.5+sl*.6)*eg*(1.-th)*.32;                 /* \u96EA\u306E\u3075\u3061\u306F\u5149\u3092\u900F\u304B\u3059 */
 c+=envR(vP,reflect(-v,normalize(n+vec3(0.,2.,0.))),.34)*F_S(.02,sat(v.y))*(.22+slush*1.1+wet)*ao;
 {vec3 q=vP*vec3(74.,20.,74.),i=floor(q),z=hash33(i);if(z.x>.955&&th<.5){vec3 m=normalize(n+(z-.5)*1.5);float s=pow(sat(dot(m,normalize(v+uSun))),80.)+.4*pow(sat(dot(m,normalize(v+vec3(0.,.4,-.9)))),60.);c+=(sl*3.4+E*2.0)*s*smoothstep(.36,.10,length(fract(q).xz-.5))*smoothstep(8.,2.,d);}}
 /* \u5149\u306E\u9053: \u6D41\u308C\u308B\u91D1\u306E\u7C92 */
 {float b=g.b;if(b>.01){float w=n3(vec3(p*3.1-vec2(0.,uTime*.10),uTime*.12)).x,k=n3(vec3(p*13.,uTime*.35)).y;c+=${Tt(.86,.125,80)}*b*(.34+1.3*smoothstep(.52,.80,w)+3.4*smoothstep(.74,.90,k));}}
 oC=vec4(c,1.);}`}),J=new ve(V,H);J.frustumCulled=!1,J.name="floor",a.group.add(J),a.floor=J;let F=new Pi(7.6,7.4,100,98);F.rotateX(-Math.PI/2),F.translate(.2,0,.4);{let B=F.attributes.position.array,q=F.index.array,W=[];for(let O=0;O<B.length;O+=3)B[O+1]=Bg(B[O],B[O+2]);let rt=O=>c(B[O*3],B[O*3+2])>.001;for(let O=0;O<q.length;O+=3)(rt(q[O])||rt(q[O+1])||rt(q[O+2]))&&W.push(q[O],q[O+1],q[O+2]);F.setIndex(W)}let K=rn({transparent:!0,uniforms:{uRfl:{value:null},uRM:{value:new Yt},uRK:{value:0}},vs:D+"out vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}",fs:D+`uniform vec4 uRip[8];uniform sampler2D uRfl;uniform mat4 uRM;uniform float uRK;in vec3 vP;void main(){vec2 p=vP.xz;vec4 H=texture(uFH,fuv(p)),g=texture(uGm,guv(p));float dp=vP.y-(H.r-.022*smoothstep(.3,.7,g.r))-(1.-g.g)*.075;if(dp<=0.)discard;vec3 v=cameraPosition-vP;float d=length(v);v/=d;
 vec4 a=n3(vec3(p*.8+vec2(uTime*.03,-uTime*.02),uTime*.035)),b=n3(vec3(p*3.1-vec2(uTime*.05,uTime*.03),uTime*.07));vec2 w=(a.xy-.5)*.10+(b.xy-.5)*.09;float hl=0.;
 for(int i=0;i<8;i++){vec4 r=uRip[i];float t=uTime-r.z;if(t<0.||t>3.2)continue;vec2 q=p-r.xy;float l=length(q)+1e-4,x=(l-t*.62)*17.,e=exp(-x*x*.10)*exp(-t*1.1)*r.w*smoothstep(0.,.1,t);w+=q/l*cos(x*1.6)*e*.55;hl+=e*max(0.,cos(x*1.6));}
 vec3 n=normalize(vec3(w.x,1.,w.y));float nv=sat(dot(n,v)),F=F_S(.03,nv);vec3 r=reflect(-v,n);r.y=abs(r.y);vec3 E=warm(texture(uFLm,fuv(p)).rgb);
 vec3 rf=envR(vP,r,.05);if(uRK>.5){vec4 c4=uRM*vec4(vP+vec3(w.x,0.,w.y)*.9,1.);vec4 m=texture(uRfl,c4.xy/c4.w*.5+.5);rf=mix(rf,m.rgb/max(1.-max(m.r,max(m.g,m.b)),.05),m.a);}
 float k=1.-exp(-dp*30.);vec3 sl=sunLight(vP+vec3(0.,.02,0.),3.);vec3 c=mix(${Tt(.8,.07,200)},${Tt(.62,.095,214)},k)*(E*.75+sl*.35);float sh=smoothstep(.010,.0,dp);
 float al=mix(.22,.70,k);vec3 o=c*al+rf*F*1.3+sl*3.*pow(sat(dot(r,uSun)),240.)*8.+E*hl*.35+(E+sl)*sh*.25;float A=sat(al+F*.8+sh*.2);oC=vec4(o/max(A,.05),A);}`}),j=new ve(F,K);return j.frustumCulled=!1,j.name="water",j.renderOrder=2,a.group.add(j),a.water=j,a.wm=K,a.step(1,1),a}var kg=new ae;kg.setAttribute("position",new se(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));var rS=new Ki,aS="out vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}",oS="vec3 dec(vec3 c){return c/max(1.-max(c.r,max(c.g,c.b)),.02);}",xr=(s,t,e)=>new wn({glslVersion:Ps,uniforms:t,vertexShader:aS,fragmentShader:(e?tf:"precision highp float;")+"layout(location=0) out highp vec4 oC;in vec2 vU;"+oS+s,depthTest:!1,depthWrite:!1});function Vg(s){let t=new Wn,e=new ve(kg,null);e.frustumCulled=!1,t.add(e);let n=(d,p)=>{e.material=d,s.setRenderTarget(p),s.render(t,rS)},i=(d,p)=>new Ye(Math.max(1,d|0),Math.max(1,p|0),{type:sn,format:je,depthBuffer:!1,minFilter:Ae,magFilter:Ae}),r=()=>({value:new ct}),a=()=>({value:null}),o=xr("uniform sampler2D t;uniform vec2 px;vec3 S(vec2 o){vec3 c=dec(texture(t,vU+o*px).rgb);float l=dot(c,vec3(.25,.65,.1));c*=smoothstep(1.05,3.2,l);return min(c,vec3(9.))/(1.+l*.12);}void main(){oC=vec4((S(vec2(-1.))+S(vec2(1.,-1.))+S(vec2(-1.,1.))+S(vec2(1.)))*.25,1.);}",{t:a(),px:r()}),c=xr("uniform sampler2D t;uniform vec2 px;void main(){vec3 c=texture(t,vU).rgb*.5;c+=(texture(t,vU+px).rgb+texture(t,vU-px).rgb+texture(t,vU+px*vec2(1.,-1.)).rgb+texture(t,vU+px*vec2(-1.,1.)).rgb)*.125;oC=vec4(c,1.);}",{t:a(),px:r()}),l=xr("uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 s=texture(t,vU+px).rgb+texture(t,vU-px).rgb+texture(t,vU+px*vec2(1.,-1.)).rgb+texture(t,vU+px*vec2(-1.,1.)).rgb;oC=vec4(texture(b,vU).rgb+s*.25*k,1.);}",{t:a(),b:a(),px:r(),k:{value:.85}}),h=xr("uniform sampler2D t;uniform mat4 uIVP;uniform vec3 uCam;void main(){float z=texture(t,vU).a*30.;vec4 h=uIVP*vec4(vU*2.-1.,1.,1.);vec3 d=normalize(h.xyz/h.w-uCam);vec4 c0=uIVP*vec4(0.,0.,1.,1.);z/=max(dot(d,normalize(c0.xyz/c0.w-uCam)),.3);float L=min(z,15.),j=hash1(gl_FragCoord.xy),s=0.;for(int i=0;i<10;i++){vec3 q=uCam+d*L*(float(i)+j)/10.;float m=winMask(q);if(m>.01){vec4 l=uShM*vec4(q,1.);vec3 e=l.xyz*.5+.5;float sh=mix(lum(texture(uShC,e.xy).rgb),1.,texture(uShD,e));float du=n3(q*.17+vec3(uTime*.004,-uTime*.002,0.)).x;s+=m*sh*(.30+1.4*du*du)*smoothstep(-.1,.5,q.y);}}float c=dot(d,uSun);oC=vec4(mix(uSunCol,vec3(lum(uSunCol))*vec3(1.05,1.,.92),.30)*s*L*.1*(.0052+.013*pow(sat(c*.5+.5),3.)),1.);}",{...Pe,t:a(),uIVP:{value:new Yt},uCam:{value:new R}},1),f=xr(`uniform sampler2D t,b,s;uniform float uFade,uEx;uniform vec2 uAsp;vec3 fit(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
void main(){vec3 c=dec(texture(t,vU).rgb);c+=texture(s,vU).rgb;c=mix(c,c+texture(b,vU).rgb*.20,1.);vec2 q=(vU-.5)*uAsp;c*=1.-.20*smoothstep(.30,.95,dot(q,q)*1.6);c*=uEx;
 c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c;c=fit(c);c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c;c=clamp(c,0.,1.);
 float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,1.10);c=max(c,vec3(.010,.012,.022));c=min(c,vec3(.998,.996,.988));c=mix(vec3(.80,.86,.93),c,uFade);
 c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,c));c+=(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5)/255.;oC=vec4(c,1.);}`,{t:a(),b:a(),s:a(),uFade:{value:1},uEx:{value:1},uAsp:r()}),u={L:[],M:[],comp:f};return u.size=(d,p)=>{for(let v of[...u.L,...u.M,u.S])v&&v.dispose();u.L=[],u.M=[];for(let v=0,m=d/4,g=p/4;v<5;v++,m/=2,g/=2)u.L.push(i(m,g)),v<4&&u.M.push(i(m,g));u.S=i(d/5,p/5),f.uniforms.uAsp.value.set(1,p/d)},u.render=(d,p,v=null)=>{let m=d.texture,g=u.L,y=u.M;o.uniforms.t.value=m,o.uniforms.px.value.set(1/d.width,1/d.height),n(o,g[0]);for(let _=1;_<5;_++)c.uniforms.t.value=g[_-1].texture,c.uniforms.px.value.set(1/g[_-1].width,1/g[_-1].height),n(c,g[_]);let A=g[4];for(let _=3;_>=0;_--)l.uniforms.t.value=A.texture,l.uniforms.b.value=g[_].texture,l.uniforms.px.value.set(1/A.width,1/A.height),n(l,y[_]),A=y[_];h.uniforms.t.value=m,h.uniforms.uIVP.value.multiplyMatrices(p.projectionMatrix,p.matrixWorldInverse).invert(),h.uniforms.uCam.value.copy(p.position),n(h,u.S),f.uniforms.t.value=m,f.uniforms.b.value=y[0].texture,f.uniforms.s.value=u.S.texture,n(f,v)},u}function Gg(s){let t=s.arr("probe"),e=20,n=9,i=24,r=ts,a=[0,1,2].map(f=>{let u=new Uint16Array(e*n*i*4);for(let p=0;p<e*n*i;p++)for(let v=0;v<4;v++)u[p*4+v]=t[p*12+v*3+f];let d=new mi(u,e,n,i);return d.format=je,d.type=sn,d.minFilter=d.magFilter=Ae,d.needsUpdate=!0,u._t=d,u});Pe.uPrR.value=a[0]._t,Pe.uPrG.value=a[1]._t,Pe.uPrB.value=a[2]._t;let o=[-5,.12,-6.6],c=[5.2,4.2,7.6],l=[e,n,i],h=r.fromHalfFloat;return(f,u,d,p)=>{let v=[f,u,d].map((y,A)=>Math.max(0,Math.min(l[A]-1.001,(y-o[A])/(c[A]-o[A])*(l[A]-1)))),m=v.map(Math.floor),g=v.map((y,A)=>y-m[A]);for(let y=0;y<3;y++){let A=[0,0,0,0];for(let _=0;_<8;_++){let T=_&1,M=_>>1&1,x=_>>2,S=(T?g[0]:1-g[0])*(M?g[1]:1-g[1])*(x?g[2]:1-g[2]),P=(((m[2]+x)*n+m[1]+M)*e+m[0]+T)*4;for(let E=0;E<4;E++)A[E]+=h(a[y][P+E])*S}p[y].set(...A)}}}function Hg(s){let n=u=>{let d=new Ye(1536,1024,{type:vn,minFilter:Ae,magFilter:Ae}),p=d.depthTexture=new ei(1536,1024,Un);return u?(p.compareFunction=Ua,p.minFilter=p.magFilter=Ae):p.minFilter=p.magFilter=Re,d},i=n(!1),r=n(!0),a=new Qi(-1,1,1,-1,.1,30);a.position.copy(np).multiplyScalar(14).add(new R(0,1.2,.4)),a.lookAt(0,1.2,.4),a.updateMatrixWorld(!0);{let u=new R,d=9,p=-9,v=9,m=-9;for(let g of[-5.2,5.2])for(let y of[-.1,3.4])for(let A of[-7,7.2])u.set(g,y,A).applyMatrix4(a.matrixWorldInverse),d=Math.min(d,u.x),p=Math.max(p,u.x),v=Math.min(v,u.y),m=Math.max(m,u.y);a.left=d,a.right=p,a.bottom=v,a.top=m,a.updateProjectionMatrix()}Pe.uShM.value.multiplyMatrices(a.projectionMatrix,a.matrixWorldInverse),Pe.uShD.value=r.depthTexture,Pe.uShC.value=r.texture;let o={stat:new Wn,dyn:new Wn,cam:a,B:r},c=xr("uniform sampler2D t,d;void main(){oC=texture(t,vU);gl_FragDepth=texture(d,vU).r;}",{t:{value:i.texture},d:{value:i.depthTexture}});c.depthTest=!0,c.depthWrite=!0,c.depthFunc=$s;let l=new Wn,h=new ae;h.setAttribute("position",new se(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let f=new ve(h,c);return f.frustumCulled=!1,l.add(f),o.bake=()=>{s.setRenderTarget(i),s.setClearColor(16777215,1),s.clear(),s.render(o.stat,a)},o.render=()=>{s.setRenderTarget(r);let u=s.autoClear;s.autoClear=!1,s.render(l,a),s.render(o.dyn,a),s.autoClear=u},o}function jg(s,t,e){let n=new mr(s),i=new Is(4);Pe.uEnv.value=i.texture;let r=gr.value;gr.value=0;for(let o of e)o.visible=!1;let a;for(let o=0;o<2;o++)a=n.fromScene(t,0,.1,60,{size:256,position:new R(0,1.7,.6)}),Pe.uEnv.value=a.texture,Pe.uEnvLod.value=Math.log2(a.width||256);for(let o of e)o.visible=!0;gr.value=r}var Ls=`
#include <skinning_pars_vertex>
void skin(inout vec3 p,inout vec3 n){vec4 v=bindMatrix*vec4(p,1.);vec4 k=skinWeight/dot(skinWeight,vec4(1.));mat4 m=k.x*getBoneMatrix(skinIndex.x)+k.y*getBoneMatrix(skinIndex.y)+k.z*getBoneMatrix(skinIndex.z)+k.w*getBoneMatrix(skinIndex.w);m=bindMatrixInverse*m*bindMatrix;p=(m*vec4(p,1.)).xyz;n=mat3(m)*n;}
`,Wg="in vec3 mB,mS,mW,mO;uniform vec4 uMo;uniform vec4 uEL,uER;vec3 gDn=vec3(0.);void morph(inout vec3 p,float lid,float eye){vec3 pc_=(p-vec3(0.,uEL.y,uEL.z))/uEL.w;vec3 d=mB*uMo.x+mS*uMo.y*(1.-eye*smoothstep(.15,1.,uMo.x))/* \u9589\u3058\u308B\u3068\u304D\u306F\u7B11\u9854\u306E\u76EE\u306E\u7D30\u3081\u3092\u5F15\u304F\u3002\u8DB3\u3057\u5408\u308F\u305B\u308B\u3068\u884C\u304D\u904E\u304E\u308B */+mW*uMo.z+mO*uMo.w;p+=d;{/* \u7B11\u3046\u3068\u7709\u306F\u3084\u308F\u3089\u304B\u306A\u5F13\u5F62: \u7709\u982D\u306F\u4E0B\u304C\u308A\u3001\u7709\u5C3B\u304C\u4E0A\u304C\u308B\uFF08\u7709\u982D\u3060\u3051\u4E0A\u304C\u308B\u3068\u56F0\u308A\u9854\u306B\u306A\u308B\uFF09 */float bx=abs(pc_.x),bw=smoothstep(.40,.85,pc_.y)*smoothstep(2.9,1.8,pc_.y)*step(-1.2,pc_.z)*uMo.y;p.y+=uEL.w*bw*(-.100*smoothstep(1.55,.70,bx)+.095*smoothstep(1.9,2.9,bx)*smoothstep(4.2,3.2,bx));}{/* \u7B11\u3046\u3068\u982C\u304C\u308A\u3093\u3054\u5F62\u306B\u76DB\u308A\u4E0A\u304C\u308A\u3001\u4E0B\u307E\u3076\u305F\u306E\u4E0B\u3092\u3075\u3063\u304F\u3089\u62BC\u3057\u4E0A\u3052\u308B\uFF08\u53E3\u3060\u3051\u306E\u4F5C\u308A\u7B11\u3044\u306B\u3057\u306A\u3044\uFF09\u3002\u5F62\u3068\u4E00\u7DD2\u306B\u9762\u306E\u5411\u304D\u3082\u5909\u3048\u308B */float sm=uMo.y*step(-4.,pc_.z);if(sm>.01&&abs(pc_.x)<3.5&&pc_.y>-3.2){vec2 q=vec2((abs(pc_.x)-1.42)/.66,(pc_.y+1.10+.18*(abs(pc_.x)-1.42))/.50);float c=exp(-dot(q,q))*smoothstep(-3.2,-1.2,pc_.z);p+=uEL.w*sm*c*vec3(sign(pc_.x)*.026,.078,.165);gDn=vec3(sign(pc_.x)*q.x*2./.66,q.y*2./.50,0.)*c*sm*.165;}/* \u76EE\u3082\u7B11\u3046: \u4E0B\u307E\u3076\u305F\u306E\u4E2D\u592E\u304C\u5F13\u306A\u308A\u306B\u4E0A\u304C\u308A\u3001\u4E0A\u307E\u3076\u305F\u3082\u4E2D\u592E\u304C\u958B\u3044\u3066\u3001\u4E09\u65E5\u6708\u3092\u4F0F\u305B\u305F\u5F62\u306B\u306A\u308B\uFF08\u773C\u7403\u306E\u4E38\u307F\u306B\u6CBF\u3063\u3066\u56DE\u3059\u306E\u3067\u3001\u3059\u304D\u9593\u306F\u958B\u304B\u306A\u3044\uFF09 */if(sm>.01){vec4 e=p.x>0.?uEL:uER;vec3 q=(p-e.xyz)/e.w;float l=length(q);if(q.z>0.&&l<2.1){float s=sm*(1.-smoothstep(.0,.5,uMo.x))*mix(.140*exp(-pow(abs(q.x*sign(p.x)-.30)/.66,2.)),-.030*exp(-pow(abs(q.x*sign(p.x)-.20)/.90,2.)),smoothstep(-.25,.25,q.y))*smoothstep(-1.30,-.42,q.y)*(1.-smoothstep(.50,1.30,q.y)*.92)*smoothstep(2.1,1.35,l);float y=q.y+s;float r2=max(q.y*q.y+q.z*q.z-y*y,1e-4);p.y=e.y+y*e.w;p.z=e.z+sqrt(r2)*e.w;}}}if(lid>.02){vec4 e=p.x>0.?uEL:uER;vec3 q=p-e.xyz;float l=length(q),r=e.w*1.045;if(l<r&&uMo.x>.02)p=e.xyz+q/l*r;}}",Ha=`
vec3 perE(vec3 n){vec3 E=irrH(n);float l=lum(E);return mix(E,l*vec3(1.16,.97,.90),.72);}
vec3 perSun(vec3 p,vec3 gn,float r){float m=winMask(p);if(m<=.002)return vec3(0.);return uSunCol*m*shadow(p+gn*.014+uSun*.03,r);}
vec3 irrAvg(vec3 p){return perE(vec3(0.,.3,0.));}
`,lS=Ha+`const vec3 S_BASE=${Tt(.855,.05,50)},S_RED=${Tt(.745,.108,16)},S_LIP=${Tt(.715,.115,12)},S_LIPD=${Tt(.54,.095,15)},S_LID=${Tt(.7,.056,30)},H_ROOT=${Tt(.64,.07,58)},H_MID=${Tt(.735,.08,64)};
vec3 sssN(float nl){vec3 w=vec3(.62,.38,.28);vec3 x=clamp((vec3(nl)+w)/(1.+w),0.,1.);return x*x*(1.6-.6*x)*.62+x*.38;}`;function qg(s){let t=s.h.rig,e=new fn,n=[],i={},r={root:e,by:i,px:{value:.001},mo:new re(0,0,0,0),gaze:new ct(0,0),mats:[],shadow:[]};t.bones.forEach((F,K)=>{let j=new ys;j.name=F;let B=t.bones.indexOf(t.parent[F]??t.parent[K]),q=t.J[K],W=B>=0?t.J[B]:[0,0,0];j.position.set(q[0]-W[0],q[1]-W[1],q[2]-W[2]),n.push(j),i[F]=j,j.userData.rest=j.position.clone(),(B>=0?n[B]:e).add(j)}),e.updateMatrixWorld(!0);let a=new er(n);r.R=t,r.bones=n;let o=new re(...t.eyes.l),c=new re(...t.eyes.r),l={uMo:{value:r.mo},uEL:{value:o},uER:{value:c}},h=(F,K)=>{let j=s.geo(F,K);if(s.has(F+".ji"))j.setAttribute("skinIndex",new se(s.arr(F+".ji"),4)),j.setAttribute("skinWeight",new se(s.arr(F+".jw"),4,!0));else{let B=j.attributes.position.count,q=new Uint8Array(B*4),W=new Uint8Array(B*4),rt=t.bones.indexOf("head");for(let O=0;O<B;O++)q[O*4]=rt,W[O*4]=255;j.setAttribute("skinIndex",new se(q,4)),j.setAttribute("skinWeight",new se(W,4,!0))}return j},f=(F,K={})=>vr(F,K,0);r.sroot=new fn;let u=(F,K,j,B)=>{let q=new _s(F,K);if(q.frustumCulled=!1,e.add(q),q.bind(a,new Yt),j){let W=new _s(F,f(j,B));W.frustumCulled=!1,W.bind(a,new Yt),r.sroot.add(W)}return q};r.add=u,r.sg=h,r.depthM=f,r.skel=a;let d={m_blink:"mB",m_smile:"mS",m_brow:"mW",m_open:"mO"},p=h("skin",d),v=s.f32("skin.mask"),m=v.length/8,g=new Float32Array(m*4),y=new Float32Array(m*4);for(let F=0;F<m;F++)for(let K=0;K<4;K++)g[F*4+K]=v[F*8+K],y[F*4+K]=v[F*8+4+K];p.setAttribute("aK",new se(g,4)),p.setAttribute("aA",new se(y,4)),p.setAttribute("aNl",new se(s.f32("skin.nl"),3)),l.uEb={value:Array.from({length:6},()=>new re)},r.eb=l.uEb.value;let _=`in vec3 aNl;in vec4 aK,aA;out vec3 vP,vN,vO,vNl;out vec4 vK,vA;${Ls}${Wg}float sqv(float x){return x*x;}uniform vec4 uEb[6];float gEb=0.;void elb(inout vec3 p,inout vec3 n){int k=p.x>0.?0:3;float b=uEb[k].w;if(b<.01)return;vec3 q=p-uEb[k].xyz,e=uEb[k+1].xyz,a=uEb[k+2].xyz;float t=dot(q,a);if(abs(t)>.11)return;vec3 rd=q-a*t;float rl=max(length(rd),1e-4),c=dot(rd,e)/rl;
 float o=smoothstep(.30,1.,c),i=smoothstep(.10,.95,-c),t1=(t-.004)/.030,g1=exp(-t1*t1),t2=t/.0125,g2=exp(-t2*t2),t3=t/.052,g3=exp(-t3*t3);float lat=1.-c*c;
 p+=b*(e*(.0098*o*g1+.0036*o*o*exp(-sqv((t-.008)/.021))+.0105*i*g2)-(rd-e*dot(rd,e))*.24*g3-e*o*.0034*exp(-(abs(t-.004)-.046)*(abs(t-.004)-.046)/.00052)+rd/rl*(-.0036*smoothstep(-.2,.9,c)*exp(-(t-.054)*(t-.054)/.00090)-.0030*o*exp(-(t+.046)*(t+.046)/.00070)));
 gEb=b*o*exp(-t*t/.00055);n=normalize(n+b*a*(.0118*o*g1*2.*t1/.030-.0105*i*g2*2.*t2/.0125*.8));}void main(){vec3 p=position,n=normal;vO=p;vK=aK;vA=aA;vNl=aNl;p-=n*.013*smoothstep(1.243,1.222,p.y)*smoothstep(1.06,1.12,p.y)*smoothstep(.078,.100,abs(p.x))*smoothstep(.185,.160,abs(p.x));elb(p,n);morph(p,aA.x,aA.x);n=normalize(n+gDn*max(n.z,0.));skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;{/* \u8155\u3068\u624B\u306F\u3001\u82B1\u3073\u3089\u306E\u5E03\u306E\u91CD\u306A\u308A\u9806\u306E\u3076\u3093\u3060\u3051\u624B\u524D\u306B\u63CF\u304F */float jw=smoothstep(1.345,1.375,vO.y)*smoothstep(1.455,1.425,vO.y)*smoothstep(.030,.045,abs(vO.x))+2.1*smoothstep(.36,.44,abs(vO.x));if(jw>0.){vec4 q=projectionMatrix*viewMatrix*vec4(vP+normalize(cameraPosition-vP)*.012*jw,1.);gl_Position.z=q.z/q.w*gl_Position.w;}}}`,T=rn({uniforms:l,vs:_,fs:lS+`uniform vec4 uEL,uMo;in vec3 vP,vN,vO,vNl;in vec4 vK,vA;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN),n=gn;float fd=smoothstep(3.,.8,d),lip=smoothstep(.24,.68,vK.x);vec3 fq=(vO-vec3(0.,uEL.y,uEL.z))/uEL.w;float face=smoothstep(-7.5,-5.,fq.y)*smoothstep(-3.,-.5,fq.z);
 n=normalize(n+(n3(vO*90.).xyz-.5)*.10*fd*(1.-lip));
 vec3 alb=S_BASE;float mo=n3(vO*7.).x-.5;alb*=1.+mo*.05;alb=mix(alb,alb*vec3(1.05,.93,.90),sat(.35+mo*1.6)*.5);alb=mix(alb,S_RED,sat(vK.y)*.40*mix(1.,smoothstep(.5,1.6,abs(fq.x)),face));alb=mix(alb,S_RED,vK.w*.24);alb=mix(alb,S_LID,sat(vK.z)*.46);
 alb=mix(alb,${Tt(.49,.072,52)},smoothstep(.015,.45,vA.w)*mix(.12,.80,smoothstep(.9,2.1,d)));                    /* \u7709\u306E\u4E0B\u5730 */
 {vec2 eq=vec2(abs(vO.x)-abs(uEL.x),vO.y-uEL.y)/uEL.w;float lt=exp(-sq((eq.y-.44+.42*sq(eq.x))/.20))*smoothstep(1.25,.75,abs(eq.x))*face;alb=mix(alb,alb*vec3(.80,.66,.60),lt*.5);}
 {vec3 q=vO-vec3(sign(vO.x)*abs(uEL.x),uEL.y,uEL.z);float l=length(q)/uEL.w,k=smoothstep(1.13,1.02,l)*step(0.,q.z),la=atan(q.x*sign(vO.x),q.z);alb=mix(alb,alb*vec3(.80,.56,.50),k*.75);float ul=smoothstep(1.41,1.35,l)*step(0.,q.z)*smoothstep(.02,.22,q.y/uEL.w)*smoothstep(1.0,2.0,d)*smoothstep(1.30,1.02,la)*smoothstep(-1.15,-.55,la)*(1.-smoothstep(.68,.80,q.y/uEL.w));alb=mix(alb,${Tt(.22,.045,40)},ul*.88);}  /* \u5F15\u304D\u3067\u3082\u8AAD\u3081\u308B\u307E\u3064\u6BDB\u306E\u7DDA */
 alb=mix(alb,mix(S_LIP,S_LIPD,pow(sat((vK.x-.5)*2.),6.)*.55),lip*.72);
 {vec3 q=(vO-vec3(0.,uEL.y-2.40*uEL.w,uEL.z+1.85*uEL.w))/uEL.w;if(q.z>-3.&&abs(q.y)<3.){float us=exp(-sq(q.x/.78)-sq((q.y+1.03-.16*q.x*q.x)/.17));alb*=mix(vec3(1.),vec3(.86,.75,.76),us*.6*(1.-lip));}vec2 nq=vec2(abs(fq.x)-.285,fq.y+1.665);nq=mat2(.92,.39,-.39,.92)*nq;float ns=exp(-sq(nq.x/.120)-sq(nq.y/.070))*smoothstep(.55,-.05,gn.y)*face*smoothstep(1.2,1.8,fq.z);alb*=mix(vec3(1.),vec3(.45,.38,.39),ns*.8);}
 float nm=0.;if(vNl.x>-1.3&&vNl.x<1.3&&abs(vNl.y)<1.3&&vNl.z>-.12){float u=vNl.x,w=abs(vNl.y),q=u<0.?length(vec2(u,w)):pow(pow(u*.96,5.)+pow(w,5.),.2);nm=smoothstep(1.05,.95,q);alb=mix(alb,${Tt(.865,.044,26)},nm*.8);}
 float hs=smoothstep(.02,.95,vA.z);alb=mix(alb,mix(H_ROOT,H_MID,.5),hs*.85);
 float ao=mix(vA.y,vA.y*vA.y,.45),a2=mix(.34,1.,ao);vec3 aoc=pow(vec3(a2),vec3(.72,.95,1.));if(abs(vO.x)<.085&&vO.y>1.25&&vO.y<1.44){float h=1.366+(.127-vO.z)*.52-vO.y,u_=exp(-max(h-.012,0.)/.050)*smoothstep(.002,.020,h)*smoothstep(.085,.040,abs(vO.x));aoc*=mix(vec3(1.),vec3(.72,.56,.52),u_*.7);}
 vec3 E=perE(normalize(mix(n,gn,.5)+v*.30))*1.30,sl=perSun(vP,gn,9.)*smoothstep(.06,.42,vA.y);vec3 c=alb*(E*aoc+sl*sssN(dot(mix(n,gn,.6),uSun)))+alb*lamps(vP,gn)*.6;
 float nv=sat(dot(n,v)),rg=mix(mix(.50,.33,lip),.22,nm);vec3 er=envR(vP,reflect(-v,n),.46);c+=er/(1.+.35*lum(er))*(.022+.20*pow(1.-nv,5.))*a2*(1.-.9*hs);c+=sl*specB(n,v,uSun,rg)*.35*(1.-hs);
 {vec3 L1=normalize(v+vec3(0.,.72,0.)+cross(vec3(0.,1.,0.),v)*.42);c+=E*specB(n,v,L1,rg)*.42*mix(1.,2.4,lip)*a2*(1.-hs);}
 c+=rimW(n,v)*alb*.55*a2*(1.-.7*face);c+=E*alb*vec3(1.08,.96,.90)*pow(1.-nv,4.)*.22*a2;oC=vec4(c,1.);}`}),M=`${Ls}void main(){vec3 p=position,n=normal;skin(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`;r.skin=u(p,T,M);let x=rn({side:Ze,uniforms:{...l,uPx:r.px},vs:`in vec2 aK;out vec3 vP,vT;out vec2 vK;out float vFc;${Ls}${Wg}void main(){vec3 p=position,n=normal;vK=aK;morph(p,0.,step(aK.x,.5));skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vT=mat3(modelMatrix)*n;{vec3 hc=vec3(0.,uEL.y,uEL.z-1.9*uEL.w),hn=vec3(0.,0.,1.);skin(hc,hn);hc=(modelMatrix*vec4(hc,1.)).xyz;vFc=dot(normalize(vP-hc),normalize(cameraPosition-vP));}gl_Position=projectionMatrix*viewMatrix*w;}`,fs:Ha+`in vec3 vP,vT;in vec2 vK;in float vFc;void main(){float far=smoothstep(1.5,3.,length(cameraPosition-vP));if(vFc<.24||vK.x<.5&&vK.y>1.-.55*far)discard;vec3 b=vK.x>.5?mix(${Tt(.52,.054,54)},${Tt(.63,.062,60)},max(vK.y,far)):mix(${Tt(.25,.042,40)},${Tt(.36,.05,42)},far*.6);vec3 v=normalize(cameraPosition-vP),t=normalize(vT);oC=vec4(b*(perE(normalize(v-t*dot(v,t)))+sunNoSh(vP)*.5),1.);}`});r.fine=u(h("fine",{...d,k:"aK"}),x);let S=new ws(1,64,48);S.rotateX(Math.PI/2);let P=F=>rn({uniforms:{uE:{value:F},uG:{value:r.gaze},uMo:{value:r.mo},uIvEye:{value:new he}},vs:`uniform vec4 uE,uMo;uniform vec2 uG;out vec3 vP,vN,vL,vHd,vE,vAx;mat3 rot(){float a=sign(uE.x)*(clamp(uG.x*sign(uE.x),-.150,.26)+.226)/* \u9F3B\u5074\u3078\u306F\u5BC4\u305B\u3059\u304E\u306A\u3044: \u76EE\u982D\u306B\u767D\u76EE\u304C\u5FC5\u305A\u6B8B\u308B */,b=uG.y;return mat3(cos(a),0.,-sin(a),0.,1.,0.,sin(a),0.,cos(a))*mat3(1.,0.,0.,0.,cos(b),-sin(b),0.,sin(b),cos(b));}
void main(){vec3 d=normalize(position);float c=smoothstep(.835,1.,d.z);vec3 q=d*(1.+.055*c);vL=q;mat3 R=rot();vHd=R*d;vec3 p=uE.xyz+(R*q*.992+vHd*(.018*smoothstep(.45,.60,vHd.x*sign(uE.x))+.104*smoothstep(.52,.86,vHd.x*sign(uE.x))*smoothstep(.78,.42,abs(vHd.y))*(1.-uMo.x)))*uE.w;/* \u76EE\u5C3B\u5074\u306F\u307E\u3076\u305F\u306E\u88CF\u307E\u3067\u308F\u305A\u304B\u306B\u5E83\u3052\u3001\u659C\u3081\u304B\u3089\u898B\u3066\u3082\u3059\u304D\u9593\u3092\u898B\u305B\u306A\u3044 */vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vAx=mat3(modelMatrix)*R[2];vE=transpose(mat3(modelMatrix)*R)*(cameraPosition-w.xyz);vN=mat3(modelMatrix)*(R*normalize(d+vec3(d.xy*1.1*smoothstep(.845,.965,d.z),0.)));gl_Position=projectionMatrix*viewMatrix*w;}`,fs:Ha+`uniform vec4 uE,uMo;uniform vec2 uG;in vec3 vP,vN,vL,vHd,vE,vAx;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);
 vec3 ld=normalize(vL),lN=normalize(ld+vec3(ld.xy*1.1*smoothstep(.80,.93,ld.z),0.)),rl=refract(-normalize(vE),lN,.75);vec3 vq=ld*(1.+.055*smoothstep(.80,1.,ld.z));
 float depth=max(vq.z-.850,0.);vec3 q=vq+rl*depth/max(-rl.z,.25);bool fr=vq.z>.78;vec2 iu=q.xy/.530;float ir=length(iu);float an=atan(iu.y,iu.x);
 vec3 scl=mix(${Tt(.885,.012,70)},${Tt(.77,.045,22)},smoothstep(.60,.98,abs(vL.x))*.32);float ve=n3(vec3(vL.xy*2.2,.3)).x;scl*=vec3(1.27,1.26,1.24);/* \u6D99\u4E18: \u76EE\u982D\u306E\u3046\u3059\u6843\u8272\u306E\u3075\u304F\u3089\u307F */float cqx=-vHd.x*sign(uE.x)-sq((vHd.y+.09)*1.9),crn=smoothstep(.500,.560,cqx);scl=mix(scl,${Tt(.72,.09,25)},smoothstep(.10,.0,abs(ve-.5))*.10*smoothstep(.45,.9,abs(vL.x)));
 float f1=n3(vec3(cos(an)*.9,sin(an)*.9,ir*.10)).x,f2=n3(vec3(cos(an)*2.6,sin(an)*2.6,ir*.22+.4)).z,f3=n3(vec3(cos(an)*5.5,sin(an)*5.5,ir*.3)).y;float fb=f1*.4+f2*.35+f3*.35;
 vec3 ic=mix(${Tt(.34,.072,246)},${Tt(.68,.074,236)},smoothstep(.28,.78,fb)*mix(.75,1.15,smoothstep(.95,.45,ir)));ic=mix(ic,${Tt(.78,.105,92)},smoothstep(.66,.44,ir+(fb-.5)*.30)*.30);
 float col_=smoothstep(.05,.0,abs(ir-.60-(f2-.5)*.10));ic*=1.-.22*col_;ic*=mix(1.,.14,smoothstep(.72,1.,ir+(f1-.5)*.05));{/* \u8679\u5F69\u306E\u7ACB\u4F53: \u7D30\u3044\u7DDA\u7DAD\u306E\u3046\u306D\uFF08\u5149\u306E\u6765\u308B\u4E0A\u5074\u304C\u660E\u308B\u304F\u3001\u53CD\u5BFE\u5074\u304C\u6C88\u3080\uFF09\u3068\u3001\u7DDA\u7DAD\u306E\u3059\u304D\u9593\u306E\u5C0F\u3055\u306A\u304F\u307C\u307F\u3001\u77B3\u5B54\u306E\u3075\u3061\u306E\u7D30\u304B\u306A\u3072\u3060 */vec2 cs_=vec2(cos(an),sin(an));float wv=.55*(f2-.5),fa=n3(vec3(cs_*13.+wv*3.,ir*.35)).y,fc=n3(vec3(cs_*24.-wv*4.,ir*.5+.3)).y,px_=fwidth(ir)*9.,lf=sat(1.5-px_);float cr=smoothstep(.60,.74,n3(vec3(cs_*3.6+7.,ir*1.7)).z)*smoothstep(.48,.58,ir)*smoothstep(.88,.72,ir);ic*=1.+lf*((fa-.5)*1.25+(fc-.5)*.75);ic*=1.-.42*cr*lf;ic+=lf*${Tt(.86,.05,218)}*.16*smoothstep(.60,.85,fa)*smoothstep(.36,.60,ir)*smoothstep(.95,.70,ir);ic=mix(ic,ic*${Tt(.62,.075,60)}*1.7,.55*smoothstep(.42,.36,ir)*(.55+.9*fc));}
 /* \u89D2\u819C\u3067\u66F2\u304C\u3063\u305F\u5149\u306F\u3001\u5149\u6E90\u306E\u53CD\u5BFE\u5074\uFF08\u4E0B\u5BC4\u308A\uFF09\u306E\u8679\u5F69\u306B\u4E09\u65E5\u6708\u5F62\u306B\u96C6\u307E\u308B */ic*=.56+1.22*smoothstep(-.6,.95,dot(normalize(iu+1e-4),-normalize(vec2(.35,.90))))*smoothstep(.26,.74,ir);
 float pu=.37;/* \u5927\u304D\u3081\u306E\u77B3\u5B54: \u5C0F\u3055\u3044\u3068\u3001\u898B\u958B\u3044\u3066\u306B\u3089\u3080\u76EE\u306B\u306A\u308B */ic=mix(ic,${Tt(.17,.03,262)},smoothstep(pu+.05,pu-.03,ir));float im=max(smoothstep(1.04,.93,ir)*(fr?1.:0.),smoothstep(.832,.862,vq.z)*smoothstep(1.9,1.2,ir));/* \u659C\u3081\u304B\u3089\u898B\u3066\u89D2\u819C\u306E\u5965\u3078\u305A\u308C\u305F\u5206\u3082\u3001\u8679\u5F69\u306E\u7E01\u306E\u8272\u3067\u767D\u76EE\u307E\u3067\u3064\u306A\u3050\uFF08\u7070\u8272\u306E\u5E2F\u3092\u51FA\u3055\u306A\u3044\uFF09 */vec3 alb=mix(scl,ic,im);alb=mix(alb,mix(${Tt(.8,.062,28)},${Tt(.66,.1,24)},smoothstep(.56,.68,cqx)),crn);n=normalize(n+vec3(0.,1.,0.)*crn*(vHd.y+.05)*2.2);
 // \u307E\u3076\u305F\u306E\u843D\u3068\u3059\u5F71
 float up=vHd.y,hx_=vHd.x*sign(uE.x),dl_=.560-.76*uMo.x-.42*sq(hx_-.30)-up;/* \u4E0A\u307E\u3076\u305F\u306E\u7E01\u304B\u3089\u4E0B\u3078\u6E2C\u3063\u305F\u8DDD\u96E2: \u7E01\u306E\u3059\u3050\u4E0B\u306F\u6FC3\u304F\u3001\u305D\u306E\u4E0B\u306F\u306A\u3060\u3089\u304B\u306B\u660E\u308B\u304F\u306A\u308B */float lidA=mix(.24,1.,smoothstep(-.03,.34,dl_))*mix(.62,1.,smoothstep(-.01,.085,dl_));lidA=mix(lidA,1.,.35*smoothstep(1.6,5.,length(cameraPosition-vP)));lidA*=mix(1.12,.62,sq(smoothstep(.12,1.02,abs(vHd.x-.06*sign(uE.x)))));lidA*=smoothstep(-.70,-.36,up)*.22+.78;
 vec3 E=perE(normalize(n+v*.6))*1.30;E=mix(E,lum(E)*vec3(1.11,.985,.915),.86*(1.-im))*mix(1.20,1.,im);/* \u767D\u76EE\u306F\u6C37\u306E\u9752\u7DD1\u3092\u62FE\u3044\u3059\u304E\u306A\u3044 */float sh=lum(perSun(vP,n,6.))/max(lum(uSunCol*winMask(vP)),1e-4);float wm=winMask(vP);vec3 sl=uSunCol*wm*sh;float nl=max(dot(n,uSun),0.);vec3 c=alb*(E*lidA*mix(1.05,1.12,im)+sl*(nl*.8+.12)*lidA*mix(1.,1.3,im));
 vec3 rf=reflect(-v,n);float F=min(F_S(.03,sat(dot(n,v))),.085);/* \u9060\u3044\u5074\u306E\u76EE\u3067\u3001\u89D2\u819C\u306E\u3075\u3061\u306E\u7167\u308A\u8FD4\u3057\u304C\u7070\u8272\u306E\u5E2F\u306B\u898B\u3048\u306A\u3044\u3088\u3046\u982D\u6253\u3061\u306B\u3059\u308B */c+=envR(vP,rf,.22)*F*mix(.5,1.1,im)*lidA;
 // \u7A93\u306E\u30AD\u30E3\u30C3\u30C1\u30E9\u30A4\u30C8\uFF08\u5BA4\u5185\u306E\u5927\u7A93\u306E\u6620\u308A\u8FBC\u307F\u3092\u78BA\u5B9F\u306B\u51FA\u3059\uFF09
 vec3 Lc=normalize(v+vec3(0.,.55,0.)+normalize(cross(vec3(0.,1.,0.),v))*.42);vec3 hv=normalize(v+Lc);{/* \u6A2A\u3092\u5411\u3044\u305F\u76EE\u3067\u3082\u3001\u5149\u306E\u70B9\u306F\u5FC5\u305A\u8679\u5F69\u306E\u4E0A\u306B\u7F6E\u304F\uFF08\u4E21\u76EE\u306E\u8996\u7DDA\u304C\u305D\u308D\u3046\uFF09 */vec3 ax=normalize(vAx);float ca_=dot(hv,ax),lm=.46;if(ca_<cos(lm))hv=normalize(ax*cos(lm)+normalize(hv-ax*ca_)*sin(lm));}vec3 e1=normalize(cross(vec3(0.,1.,0.),hv)),e2=cross(hv,e1);float efar=smoothstep(1.6,5.,length(cameraPosition-vP));vec2 cu=vec2(dot(n,e1),dot(n,e2))*mix(1.,.72,efar);vec2 cq=abs(cu*vec2(1.12,.86));/* \u5E83\u9593\u306E\u5927\u7A93\u304C\u305D\u306E\u307E\u307E\u6620\u308B: \u4E0A\u304C\u3068\u304C\u3063\u305F\u30A2\u30FC\u30C1\u5F62\u3067\u3001\u6C37\u308C\u3093\u304C\u306E\u6BB5\u304C\u3046\u3063\u3059\u3089\u8AAD\u3081\u308B */float ay=(cu.y+.075)/.185,aw=.090*sqrt(sat(1.-pow(sat(ay),2.2))),cl=smoothstep(.012,-.010,abs(cu.x)-aw)*smoothstep(-.06,.05,ay)*smoothstep(1.,.90,ay)*step(0.,dot(n,hv));cl*=1.-.26*(1.-efar)*smoothstep(.10,.03,abs(fract(ay*3.2)-.5));cl=max(cl,.16*exp(-dot(cu,cu)*46.)*step(0.,dot(n,hv)));c+=cl*(E*.95+.45)*mix(.05,1.,smoothstep(1.02,.90,ir));
 float cl2=smoothstep(.05,.0,length(cu-vec2(-.20,-.22)))*smoothstep(.92,.70,ir);/* \u767D\u76EE\u3068\u306E\u5883\u306E\u66F2\u304C\u308A\u3067\u540C\u3058\u5149\u304C\u4E8C\u91CD\u306B\u5199\u308B\u306E\u3092\u9632\u3050 */c+=cl2*E*.45*(fr?1.:0.);{float dl=length(iu-vec2(.0,-.52));c+=ic*E*smoothstep(.60,.0,dl)*im*.28;}
 // \u4E0B\u307E\u3076\u305F\u306E\u7E01\u306E\u6D99\u306E\u3059\u3058
 {float hx=vHd.x*sign(uE.x),dx_=sq((hx-.3)*(hx>.3?1.15:1.)),e0=-.52+.30*dx_+.34*dx_*dx_,e1=e0+.085*exp(-sq((hx-.10)/1.25))+.140*(1.-smoothstep(.0,.5,uMo.x))*exp(-sq((hx-.30)/.66)),ly=vHd.y-mix(e0,e1,uMo.y*(1.-smoothstep(.15,1.,uMo.x)));/* \u7E01\u306E\u5B9F\u969B\u306E\u9AD8\u3055\uFF08\u7B11\u3046\u3068\u4E0A\u304C\u308B\uFF09\u306B\u5408\u308F\u305B\u308B */float pz_=max(length(cameraPosition-vP)*.00035/uE.w,.0);float tl=smoothstep(.013+pz_,.001,abs(ly-.021)),wv=.45+.55*n3(vec3(hx*5.,.3,sign(uE.x))).x;c*=mix(1.,.80,smoothstep(.16,.03,ly)*(1.-tl));c=mix(c,${Tt(.8,.062,28)}*E*.95,smoothstep(.018,-.010,ly)*.85);c+=lum(E)*vec3(.24,.22,.21)*tl*wv*wv*smoothstep(.74,.42,abs(hx-.08));}/* \u4E0B\u307E\u3076\u305F\u306E\u3046\u3059\u6843\u8272\u306E\u7E01\u3068\u3001\u305D\u306E\u4E0A\u306B\u305F\u307E\u308B\u6D99 */c*=1.+.16*efar;
 oC=vec4(c,1.);}`});r.eyes=[o,c].map(F=>{let K=new ve(S,P(F));K.frustumCulled=!1;let j=i.head,B=t.bones.indexOf("head");return K.position.set(-t.J[B][0],-t.J[B][1],-t.J[B][2]),j.add(K),K}),r.hc=Array.from({length:72},()=>new R),r.puf=[new re(0,-9,0,.1),new re(0,-9,0,.1)],r.pufb=new R(0,0,-1);let E=`uniform vec4 uPuf[2];uniform vec3 uPufB;uniform vec2 uHB;uniform vec3 uHC[72];float chestW(float y){return 1.-smoothstep(1.265,1.425,y);}
mat4 hairM(float y){mat4 a=getBoneMatrix(uHB.x);float w=chestW(y);if(w<=0.)return bindMatrixInverse*a*bindMatrix;mat4 b=getBoneMatrix(uHB.y);return bindMatrixInverse*(a*(1.-w)+b*w)*bindMatrix;}
void puff(inout vec3 w,float az){float fw=smoothstep(78.,74.,abs(fract(az)*360.-180.));vec3 sd=normalize(uPuf[1].xyz-uPuf[0].xyz);for(int i=0;i<2;i++){vec3 bk=mix(uPufB*1.02+vec3(0.,.12,0.)+(i==0?sd:-sd)*.5,(i==0?sd:-sd)*1.15-uPufB*.55,fw);/* \u9854\u306E\u6A2A\u304B\u3089\u524D\u3078\u5782\u308C\u308B\u675F\u306F\u3001\u80CC\u4E2D\u5074\u3067\u306A\u304F\u80F8\u306E\u524D\u3078\u3088\u3051\u308B */vec3 d=(w-uPuf[i].xyz)*vec3(1.,mix(1.,.58,fw),1.);/* \u524D\u3078\u5782\u308C\u308B\u675F\u306F\u3001\u8896\u306E\u4E0A\u304B\u3089\u3086\u308B\u3084\u304B\u306B\u3088\u3051\u59CB\u3081\u308B */float l=length(d),r=uPuf[i].w*mix(.92,1.,fw),R=r*mix(1.22,1.42,fw);if(l<R&&l>1e-4){vec3 e=normalize(d/l+bk);float q=dot(d,e),o=1.-l*l/(R*R),k=r*1.02*o;/* \u3088\u3051\u59CB\u3081\u306E\u50BE\u304D\u30820\u304B\u3089: \u5883\u76EE\u3067\u6298\u308C\u306A\u3044 */w+=e*(-q+sqrt(q*q+k*k));}}}
vec3 sway(float az,float t){if(t<=.001)return vec3(0.);float x=fract(az)*12.;int i=int(x);float f=fract(x);float y=clamp(t,0.,1.)*5.;int j=min(int(y),4);float g=y-float(j);int i2=(i+1)%12,a=max(j-1,0),c=min(j+2,5);/* \u7BC0\u306E\u9593\u306F\u66F2\u7DDA\u3067\u3064\u306A\u3050: \u76F4\u7DDA\u3060\u3068\u3001\u7BC0\u306E\u6240\u3067\u9AEA\u304C\u8098\u306E\u3088\u3046\u306B\u6298\u308C\u3066\u898B\u3048\u308B */vec3 p0=mix(uHC[i*6+a],uHC[i2*6+a],f),p1=mix(uHC[i*6+j],uHC[i2*6+j],f),p2=mix(uHC[i*6+j+1],uHC[i2*6+j+1],f),p3=mix(uHC[i*6+c],uHC[i2*6+c],f);return p1+.5*g*(p2-p0+g*(2.*p0-5.*p1+4.*p2-p3+g*(3.*(p1-p2)+p3-p0)));}`,N={uHC:{value:r.hc},uPuf:{value:r.puf},uPufB:{value:r.pufb},uPx:r.px,uHB:{value:new ct(t.bones.indexOf("head"),t.bones.indexOf("spine_03"))}},k=(F,K)=>`${F||K?"out vec3 vS;":""}in vec3 aT;in vec4 aA;in vec2 aB;in float aC,aW;out vec3 vP,vN,vT,vH;smooth out vec4 vA;smooth out float vW;out vec4 vCn;out float vCov,vBy;flat out float vZk;uniform float uPx,uLk;${Ls}${E}void main(){vec3 p=position,n=normal,h=p-vec3(0.,1.40,.005);h=normalize(mix(vec3(h.x,.02,h.z)*2.,h-vec3(0.,.07,.012),clamp((p.y-1.36)/.12,0.,1.)));mat4 m=hairM(p.y);mat3 r=mat3(modelMatrix)*mat3(m);vH=r*h;vec4 w=modelMatrix*m*vec4(p,1.);w.xyz+=sway(aA.x,aA.y);puff(w.xyz,aA.x);vP=w.xyz;vN=r*n;vT=r*aT;vA=aA;vCov=1.;float wd=aW,d0=length(cameraPosition-(modelMatrix*vec4(0.,1.35,0.,1.)).xyz);${F?"float d=length(cameraPosition-vP);float need=d*uPx*.55;float ex=max(0.,need-.00036);vP+=normalize(vN)*ex;vCov=min(1.,.00036/need);if(fract(aA.z*7.13)>1.-smoothstep(1.1,2.2,d0))vP=vec3(0.,-9.,0.);w=vec4(vP,1.);":`if(uLk<.5){/* \u5F15\u304D\u3067\u306F\u82AF\u3092\u308F\u305A\u304B\u306B\u592A\u3089\u305B\u3001\u4E0A\u306E\u675F\u3068\u306E\u3042\u3044\u3060\u306B\u5411\u3053\u3046\u306E\u666F\u8272\u304C\u70B9\u7DDA\u306B\u306A\u3063\u3066\u306E\u305E\u304F\u306E\u3092\u9632\u3050 */w.xyz+=normalize(vN)*min(.0030,aW*.5)*(1.-smoothstep(.55,.88,aB.y))*smoothstep(1.0,1.9,d0)*mix(1.,.30,smoothstep(1.47,1.53,p.y));vP=w.xyz;}if(uLk>.5){{/* \u8F2A\u90ED\u3067\u771F\u6A2A\u3092\u5411\u304F\u675F\u306F\u3001\u9AEA\u306E\u304B\u305F\u307E\u308A\u304B\u3089\u6D6E\u3044\u305F\u70B9\u7DDA\u306E\u7E01\u53D6\u308A\u306B\u898B\u3048\u308B: \u304B\u305F\u307E\u308A\u306E\u5185\u5074\u3078\u5BC4\u305B\u3066\u96A0\u3059 */vec3 h_=normalize(vec3(vH.x,0.,vH.z)+1e-5);vP-=h_*.0036*smoothstep(.34,.0,dot(h_,normalize(cameraPosition-vP)))*(1.-smoothstep(1.47,1.52,p.y))*(1.-smoothstep(.62,.90,aB.y));w.xyz=vP;}float d=length(cameraPosition-vP),kp=clamp(.0032/(d0*uPx*1.5)*1.7,.62,1.),nk_=smoothstep(.9,2.4,d0);/* \u5206\u3051\u76EE\u30FB\u751F\u3048\u969B\u306E\u77ED\u3044\u6BDB\uFF08\u5370\u3064\u304D\uFF09: \u5F15\u304D\u3067\u592A\u3089\u305B\u308B\u3068\u56DB\u89D2\u3044\u5207\u308C\u7AEF\u306B\u898B\u3048\u308B\u306E\u3067\u3001\u592A\u3089\u305B\u305A\u8584\u3081\u3066\u6EB6\u304B\u3059\u3002\u5206\u3051\u76EE\u306E\u6BDB\u306F\u3001\u624B\u3092\u632F\u308B\u8DDD\u96E2\u3067\u306F\u9577\u3044\u675F\u306B\u4EFB\u305B\u3066\u6D88\u3059 */float sh_=step(2.,aA.x);if(sh_>.5){kp=aA.x<6.?1.02-1.04*smoothstep(1.2,2.0,d0):1.;nk_=0.;}float need=d*uPx*mix(.62,1.9,nk_);vCov=mix(clamp(aW/need*1.25,0.,1.),1.,nk_);/* \u5BC4\u308A\u3067\u306F\u3001\u6839\u5143\u3068\u6BDB\u5148\u3092\u592A\u3089\u305B\u305A\u753B\u7D20\u306E\u8986\u308F\u308C\u5177\u5408\u3067\u8584\u3081\u308B\uFF08\u592A\u3089\u305B\u308B\u3068\u5207\u308A\u53E3\u304C\u5237\u6BDB\u306E\u3088\u3046\u306B\u305D\u308D\u3046\uFF09 */if(fract(aA.z*7.13)>kp)vP=vec3(0.,-9.,0.);else{float ex=max(0.,need*mix(1.,.10,smoothstep(.55,.97,aB.y))-aW)*smoothstep(.00006,.0007,aW);/* \u3082\u3050\u3063\u3066\u6D88\u3048\u308B\u6240\u306F\u3001\u5F15\u304D\u3067\u3082\u592A\u3089\u305B\u306A\u3044 */vec3 b_=normalize(cross(vT,vN)),s_=cross(normalize(vT),normalize(cameraPosition-vP));vP+=b_*(aA.w-.5)*2.*ex;wd+=ex;s_/=max(length(s_),1e-4);float pj=dot(b_,s_),mn=need*(1.-sh_)*smoothstep(.00006,.0007,aW)*mix(1.,.10,smoothstep(.55,.97,aB.y))-wd*abs(pj);if(mn>0.)vP+=s_*(pj<0.?-1.:1.)*(aA.w-.5)*2.*mn;/* \u771F\u6A2A\u3092\u5411\u3044\u305F\u8584\u3044\u675F\u3082\u3001\u753B\u9762\u30671\u753B\u7D20\u3088\u308A\u7D30\u304F\u3057\u306A\u3044\uFF08\u629C\u3051\u3066\u767D\u3044\u70B9\u7DDA\u306B\u898B\u3048\u308B\uFF09 */}w=vec4(vP,1.);} // \u9060\u304F\u3067\u306F\u6BDB\u675F\u3092\u9593\u5F15\u3044\u3066\u592A\u3089\u305B\u30011\u753B\u7D20\u672A\u6E80\u306E\u3061\u3089\u3064\u304D\u3092\u7121\u304F\u3059
`}${F||K?"vS=sunLight(vP+vN*.006,10.);":""}vW=wd;vCn=vec4(aB,aC,aA.z);vBy=p.y;vZk=-projectionMatrix[3][2]*.5;gl_Position=projectionMatrix*viewMatrix*w;${F?"":"if(uLk>.5){vec4 q=projectionMatrix*viewMatrix*vec4(w.xyz+normalize(cameraPosition-w.xyz)*((mix(.0042,.0012,smoothstep(1.46,1.54,p.y))+mix(.0026,.0066,smoothstep(1.47,1.53,p.y))*fract(aA.z*137.31)+(.0030*(1.-abs(aA.w*2.-1.))+(aA.w-.5)*.0044*(fract(aA.z*57.7)*2.-1.))*mix(1.,.5,smoothstep(1.47,1.53,p.y)))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}else{/* \u82AF\u306E\u623F\u3069\u3046\u3057\u304C\u91CD\u306A\u308B\u5883\u76EE: \u6BDB\u7B4B\u3054\u3068\u306B\u5965\u884C\u304D\u3092\u5909\u3048\u3001\u8F2A\u5207\u308A\u306E\u76F4\u7DDA\u3067\u306F\u306A\u304F\u6BDB\u5148\u306E\u4E26\u3073\u306B\u898B\u305B\u308B */float a7=aA.w*6.2832;vec4 q=projectionMatrix*viewMatrix*vec4(w.xyz-normalize(cameraPosition-w.xyz)*(.0042*(.5+.27*sin(a7*7.+aA.z*91.)+.23*sin(a7*4.+aA.z*57.))*(1.-smoothstep(1.43,1.48,p.y))),1.);gl_Position.z=q.z/q.w*gl_Position.w;}/* \u6839\u5143\u3067\u571F\u53F0\u306E\u9762\u3068\u91CD\u306A\u308B\u6240\u306F\u3001\u675F\u3092\u5FC5\u305A\u624B\u524D\u306B\u63CF\u304F\uFF08\u5965\u884C\u304D\u306E\u5224\u5B9A\u304C\u5165\u308C\u66FF\u308F\u3063\u3066\u70B9\u3005\u306B\u306A\u308B\u306E\u3092\u9632\u3050\uFF09 */"}}`,D=Ha+`const vec3 H_ROOT=${Tt(.615,.078,58)},H_MID=${Tt(.735,.088,66)},H_TIP=${Tt(.85,.08,76)};
in vec3 vP,vN,vT,vH;smooth in vec4 vA;smooth in float vW;in vec4 vCn;in float vCov,vBy;flat in float vZk;uniform float uLk;
void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 t=normalize(vT),n=normalize(vN),hh=normalize(vH);if(dot(n,v)<0.)n=uLk>.5?-n:normalize(n+v*(.1-dot(n,v)));float far=smoothstep(1.6,5.,d),near=smoothstep(4.,1.2,d);
 float u=sat(vCn.y),root=sat(vCn.x),ao=sat(vCn.z),rs=floor(vCn.w*512.+.25)/512.,crown=smoothstep(1.48,1.53,vP.y),brd=uLk<.5?step(abs(vCn.x-.75),.012):0.;
 n=normalize(mix(n,hh,.55));n=normalize(n-t*dot(n,t));vec3 b=normalize(cross(t,n));float X=(vA.w-.5)*2.*vW+rs*3.1;
 vec4 a=n3(vec3(X*30.,u*.8+rs*3.,rs*5.)),e=n3(vec3(X*105.,u*1.1,rs*9.));float g1=a.x-.5,g2=(e.y-.5)*near;
 n=normalize(n+b*(g1*.55+g2*.9));t=normalize(t+n*(g1*.16+g2*.14+(rs-.5)*.10));
 vec3 col=mix(H_ROOT,H_MID,smoothstep(0.,.8,root*.55+u*.7));col=mix(col,H_TIP,smoothstep(.30,1.,u)*.55);col*=.92+.16*rs+g1*.42+g2*.60;
 float o=mix(.42,1.,smoothstep(.0,.85,ao))*mix(.80,1.,root);o=mix(o,max(o,.80),crown);o*=1.-.30*smoothstep(.60,.90,a.y)*(1.-.5*crown);if(brd>.5)o*=mix(1.,.50,smoothstep(.40,.98,abs(cos(vA.w*6.2832))));vec3 oc=pow(vec3(o),vec3(.62,1.,1.42));
 vec3 E=perE(normalize(n+v*.25))*1.16;vec3 sl=perSun(vP,n,10.);vec3 c=col*E*oc;float tl=dot(t,uSun),sn=sqrt(max(0.,1.-tl*tl)),nl=dot(n,uSun);c+=col*sl*sn*sat(nl*.65+.35)*.62*o;
 vec3 h=normalize(v+uSun);float d1=dot(normalize(t+n*.09),h),d2=dot(normalize(t-n*.13),h);c+=sl*sat(nl*1.4+.25)*(pow(sqrt(max(0.,1.-d1*d1)),mix(80.,20.,far))*.20*${Tt(.95,.03,80)}+pow(sqrt(max(0.,1.-d2*d2)),mix(20.,8.,far))*.50*col)*o;
 c+=sl*col*1.4*pow(sat(dot(-v,uSun)*.5+.5),5.)*(.35+.65*u)*o;
 vec3 tw=normalize(vec3(.22,.80,.55));float d3=dot(normalize(t+n*(.05+g1*.16)),normalize(v+tw)),ring=pow(sqrt(max(0.,1.-d3*d3)),mix(34.,10.,far))*sat(dot(n,tw)*1.3+.1);c+=E*ring*(vec3(.16,.115,.06)+col*.95)*o*.9;
 {float hy=hh.y,j=(rs-.5)*.10+g1*.05,bd=exp(-sq((hy+j-.80)/.055));c+=(col*1.05+vec3(.10,.07,.03))*(E*.55+sl*.40)*bd*.62*(1.+.8*(rs-.5))*o*(1.-.55*crown);float ta=abs(dot(t,v));c*=1.+crown*(-.05+.60*exp(-sq((ta-.34-(rs-.5)*.2)/.20)));}
 c+=rimW(n,v)*(col*1.5+vec3(.10,.07,.03))*o*o+col*lamps(vP,hh)*.8;{float ins=smoothstep(-.02,-.45,dot(hh,v))*smoothstep(1.50,1.42,vP.y);c=mix(c,c*vec3(.70,.66,.58),ins*.7);}
 oC=vec4(min(c,vec3(3.2)),1.);}`,V={t:"aT",a:"aA",b:"aB",c:"aC",w:"aW"},H=`in vec4 aA;${Ls}${E}void main(){vec3 p=position;vec4 w=modelMatrix*hairM(p.y)*vec4(p,1.);w.xyz+=sway(aA.x,aA.y);puff(w.xyz,aA.x);gl_Position=projectionMatrix*viewMatrix*w;}`,J=F=>rn({uniforms:{...N,uLk:{value:F}},vs:k(!1,0),fs:D,side:Ze,po:F?0:.8});return r.hair=[u(h("hcore",V),J(0),H,N),u(h("hlock",V),J(1))],r}var ja=Ha+`
const vec3 F_ROSE=${Tt(.735,.12,5)},F_PINK=${Tt(.83,.082,6)},F_PALE=${Tt(.905,.046,15)},F_LILAC=${Tt(.835,.062,335)},F_GOLD=${Tt(.775,.128,72)},F_LEAF=${Tt(.62,.078,134)},F_CREAM=${Tt(.93,.035,75)};
/* \u30B5\u30C6\u30F3: \u56DE\u308A\u8FBC\u3080\u62E1\u6563\uFF0B\u7CF8\u65B9\u5411\u306B\u4F38\u3073\u305F\u8276\uFF0B\u659C\u3081\u306E\u660E\u308B\u307F\u3002tr=\u88CF\u304B\u3089\u306E\u900F\u3051 */
vec3 fabric(vec3 p,vec3 n,vec3 gn,vec3 v,vec3 T,vec3 alb,float ao,float gloss,float tr){vec3 sl=perSun(p,gn,8.);float nl=dot(n,uSun);vec3 E=irrH(n);E=mix(E,lum(E)*vec3(1.09,.985,.95),.42)*1.10;vec3 aoc=pow(vec3(max(ao,.03)),vec3(.76,1.02,.84));
 vec3 c=alb*(E*aoc+sl*(sat(nl*.88+.12)*.92*mix(.6,1.,ao))+lamps(p,gn)*.7);c+=mix(vec3(lum(alb)),alb,.4)*alb*(E*.30+sl*sat(-nl*.8+.2)*.9)*tr*(.4+.6*ao);
 float nv=sat(dot(n,v));vec3 h=normalize(v+uSun),B=normalize(cross(T,n));float th=dot(B,h),nh=sat(dot(n,h));c+=sl*sat(nl*1.3+.05)*(exp(-sq(th/.34))*pow(nh,14.)*.56*alb+exp(-sq(th/.13))*pow(nh,60.)*.32)*gloss;
 float F=.045+.5*pow(1.-nv,5.);vec3 r=reflect(-v,normalize(n+B*dot(v,B)*.35));c+=envR(p,r,.40)*F*gloss*ao*1.5*mix(vec3(1.),alb*1.3,.35);
 c+=E*alb*pow(1.-nv,3.)*.30*ao+rimW(n,v)*mix(alb,vec3(lum(alb)),.3)*1.1*mix(ao,1.,.35);return c;}
float weave(vec2 q){return (sin(q.x)*sin(q.y))*.5+.5;}
vec3 sparkle(vec3 p,vec3 n,vec3 v,vec3 sl,vec3 E,float dist){vec3 q=p*170.,c=floor(q),h=hash33(c);if(h.x<.80||dist>6.)return vec3(0.);vec3 m=normalize(n+(hash33(c+3.)-.5)*1.3);float d=max(dot(m,normalize(v+uSun)),0.),d2=max(dot(m,normalize(v+vec3(.2,.9,.5))),0.),rs=mix(.09,.34,h.y*h.y*h.y),r=smoothstep(rs,rs*.25,length(fract(q)-.5-(h-.5)*.5));return (sl*pow(d,160.)*26.+E*pow(d2,120.)*9.)*mix(vec3(1.,.86,.62),vec3(1.,.80,.88),h.z)*r*smoothstep(6.,1.8,dist);}
#define FACE(gn,v) float bk=gl_FrontFacing?0.:smoothstep(.42,.62,-dot(gn,v));if(bk>.0)gn=-gn;{float k_=dot(gn,v);if(k_<.20)gn=normalize(gn+v*(.20-k_)*.9);}
`,cS=(s,t)=>`uniform sampler2D uCl;uniform vec4 uKnee[2];uniform vec3 uSwg;
vec3 cr(int c,int r){c=(c+${s*2})%${s};if(r<0)return 2.*texelFetch(uCl,ivec2(c,0),0).xyz-texelFetch(uCl,ivec2(c,1),0).xyz;if(r>${t-1})return 2.*texelFetch(uCl,ivec2(c,${t-1}),0).xyz-texelFetch(uCl,ivec2(c,${t-2}),0).xyz;return texelFetch(uCl,ivec2(c,r),0).xyz;}
void surfS(vec2 uv,out vec3 P,out vec3 U,out vec3 V){float x=uv.x*${s}.-.5,y=clamp(uv.y,0.,1.)*${t-1}.;float fx=floor(x),fy=min(floor(y),${t-2}.);float s=x-fx,t=y-fy;int ix=int(fx),iy=int(fy);
 vec4 a=vec4((1.-s)*(1.-s)*(1.-s),3.*s*s*s-6.*s*s+4.,-3.*s*s*s+3.*s*s+3.*s+1.,s*s*s)/6.,da=vec4(-(1.-s)*(1.-s),3.*s*s-4.*s,-3.*s*s+2.*s+1.,s*s)*.5;
 vec4 b=vec4(-t*t*t+2.*t*t-t,3.*t*t*t-5.*t*t+2.,-3.*t*t*t+4.*t*t+t,t*t*t-t*t)*.5,db=vec4(-3.*t*t+4.*t-1.,9.*t*t-10.*t,-9.*t*t+8.*t+1.,3.*t*t-2.*t)*.5;P=U=V=vec3(0.);
 for(int j=0;j<4;j++){vec3 q=vec3(0.),d=vec3(0.);for(int i=0;i<4;i++){vec3 k=cr(ix+i-1,iy+j-1);q+=k*a[i];d+=k*da[i];}P+=q*b[j];U+=d*b[j];V+=q*db[j];}U*=${s}.;V*=${t-1}.;}
// \u30AE\u30E3\u30B6\u30FC\u306E\u3072\u3060: \u8170\u3067\u7D30\u304B\u304F\u3001\u88FE\u3078\u5411\u304B\u3063\u3066\u5927\u304D\u304F\u5408\u6D41\u3059\u308B\u3002\u8FD4\u308A\u5024=(\u9AD8\u3055, d/du, d/dv)
float ph(vec2 q){return 6.28318*(19.*q.x)+1.3*sin(6.28318*3.*q.x+.8)+.9*sin(6.28318*5.*q.x+2.1)+.55*sin(q.y*3.4+6.28318*2.*q.x)*q.y;}
float fold(vec2 q){float p=ph(q),am=.62+.38*sin(6.28318*4.*q.x+1.7);float big=(cos(p)+.26*cos(2.*p+.9*sin(q.y*2.+q.x*25.)))*mix(.0030,.0215,smoothstep(0.,1.,pow(q.y,.75)))*mix(.7,am+.25,q.y);float sm=cos(p*2.+1.9*sin(6.28318*7.*q.x))*.0042*smoothstep(.62,.02,q.y)*smoothstep(0.,.03,q.y);return big+sm;}
vec3 cl(vec2 uv){float x=uv.x*${s}.-.5,y=clamp(uv.y,0.,1.)*${t-1}.,fx=floor(x),fy=min(floor(y),${t-2}.);int i=int(fx),j=int(fy);return mix(mix(cr(i,j),cr(i+1,j),x-fx),mix(cr(i,j+1),cr(i+1,j+1),x-fx),y-fy);}
/* \u6B69\u304F\u3068\u3001\u524D\u3078\u51FA\u308B\u819D\u3068\u3059\u306D\u304C\u5185\u5074\u304B\u3089\u5E03\u3092\u62BC\u3057\u51FA\u3059: \u5DE6\u53F3\u4EA4\u4E92\u306B\u524D\u306E\u3072\u3060\u304C\u6301\u3061\u4E0A\u304C\u308A\u3001\u88FE\u304C\u5C11\u3057\u4E0A\u304C\u3063\u3066\u9774\u5148\u304C\u306E\u305E\u304F */
void knee(vec2 uv,inout vec3 P,inout vec3 U,inout vec3 V){for(int k=0;k<2;k++){vec4 q=uKnee[k];if(q.w<.002)continue;vec2 d=P.xz-uKnee[k].xy;float a=q.z,l=length(d)+1e-4;vec2 f=vec2(sin(a),cos(a)),e=d/l;float c=dot(e,f);if(c<.2)continue;float t=clamp((c-.2)/.8,0.,1.),t3=t*t*t,g=t3*t,w=smoothstep(.22,.92,uv.y),dw=0.;{float s=clamp((uv.y-.22)/.70,0.,1.);dw=6.*s*(1.-s)/.70;}float m=q.w*g*w,dg=q.w*4.*t3/.8*w;vec2 fu=(f-e*c)/l;float mu=dg*dot(fu,U.xz),mv=dg*dot(fu,V.xz)+q.w*g*dw;vec3 D=vec3(f.x,.20*uv.y,f.y);P+=D*m;U+=D*mu;V+=D*mv+vec3(0.,.20*m,0.);}}
/* \u88FE\u306E\u3055\u3056\u6CE2: \u4E00\u6B69\u3054\u3068\u306B\u3001\u8DB3\u53D6\u308A\u304B\u3089\u534A\u6B69\u9045\u308C\u3066\u88FE\u3092\u56DE\u3063\u3066\u3044\u304F\uFF08\u91E3\u308A\u9418\u304C\u6ED1\u308B\u3088\u3046\u306B\u898B\u305B\u306A\u3044\uFF09 */
void swish(vec2 uv,inout vec3 P,inout vec3 U,inout vec3 V){if(uSwg.y<.01)return;vec2 d=P.xz-uKnee[0].xy;float l=length(d)+1e-4;vec2 e=d/l;float q=clamp((uv.y-.22)/.78,0.,1.),w=q*q*(3.-2.*q),dw=6.*q*(1.-q)/.78,th=atan(e.x,e.y)-uSwg.z,ph=uSwg.x-2.2*(1.-uv.y);
float s=.044*sin(2.*th+ph)+.028*sin(3.*th-ph+1.3)+.013*sin(7.*th+2.*ph),ds=.088*cos(2.*th+ph)+.084*cos(3.*th-ph+1.3)+.091*cos(7.*th+2.*ph);vec3 D=vec3(e.x,.10+2.2*s,e.y);float a=uSwg.y;vec2 g=vec2(e.y,-e.x)/l;P+=D*(a*w*s);U+=D*(a*w*ds*dot(g,U.xz));V+=D*(a*(w*ds*dot(g,V.xz)+s*dw));}
void skirt(vec2 uv,float off,float fk,out vec3 P,out vec3 N,out vec3 Tn,out float h){vec3 U,V;surfS(uv,P,U,V);knee(uv,P,U,V);swish(uv,P,U,V);N=normalize(cross(V,U));h=fold(uv);float eu=.0008,ev=.004;float hu=(fold(uv+vec2(eu,0.))-fold(uv-vec2(eu,0.)))/(2.*eu),hv=(fold(uv+vec2(0.,ev))-fold(uv-vec2(0.,ev)))/(2.*ev);float tp=smoothstep(.006,.075,uv.y),ov=step(h*fk,h-.0035)*step(fk,.99)/* \u3072\u3060\u306E\u5C71\u3067\u306F\u4E0B\u306E\u30B9\u30AB\u30FC\u30C8\u304B\u3089\u96E2\u308C\u306A\u3044\uFF08\u5C71\u304C\u82B1\u3073\u3089\u3092\u7A81\u304D\u629C\u3051\u306A\u3044\uFF09 */,d=mix(h*fk,h-.0035,ov)*tp,o_=off*mix(.70,1.,tp);fk=mix(fk,1.,ov);hu*=tp;P+=N*d;if(off>.004){/* \u82B1\u3073\u3089\u306E\u5F35\u308A\u51FA\u3057\u306F\u3001\u5E45\u306E\u5E83\u3044\u7BC4\u56F2\u3067\u306A\u3089\u3057\u305F\u5411\u304D\u3078\u3002\u7D30\u304B\u306A\u8C37\u306E\u6CD5\u7DDA\u306B\u5F93\u3046\u3068\u3001\u8C37\u306E\u4E2D\u3067\u7E01\u304C\u88CF\u8FD4\u3063\u3066\u81EA\u5206\u306B\u91CD\u306A\u308B */vec3 Nw=normalize(cross(cl(uv+vec2(0.,.11))-cl(uv-vec2(0.,.11)),cl(uv+vec2(.055,0.))-cl(uv-vec2(.055,0.))));P+=normalize(mix(N,Nw,smoothstep(.0,.12,uv.y)*.92))*o_;}else P+=N*o_;P.y-=.0045*exp(-uv.y*uv.y*900.);/* \u4ED8\u3051\u6839\u3067\u306F\u91CD\u306A\u308A\u3082\u3072\u3060\u3082\u5E2F\u306E\u4E0B\u3078\u53CE\u307E\u308B */U+=N*hu*fk;V+=N*hv*fk;N=normalize(cross(V,U));Tn=normalize(V);h=h/mix(.0062,.024,smoothstep(0.,1.,uv.y));}
`;function Xg(s,t,e){let n=s.f32("cloth.par"),i=Math.round(n[0]),r=Math.round(n[1]),a=n[2],o=n[3],c=n.slice(4,11),l=s.f32("cloth.x"),h=s.f32("cloth.pin"),f=s.f32("cloth.rw"),u=new Xe(new Float32Array(i*r*4),i,r,je,ln);u.minFilter=u.magFilter=Re,u.needsUpdate=!0;let d={C:i,R:r,rv:a,H:o,cone:c,x0:l,pin0:h,rw:f,tex:u,shadow:[],sway:{uCl:{value:u},uKnee:{value:[new re,new re]},uSwg:{value:new R}},set(W){let rt=u.image.data;for(let O=0,st=i*r;O<st;O++)rt[O*4]=W[O*3],rt[O*4+1]=W[O*3+1],rt[O*4+2]=W[O*3+2];u.needsUpdate=!0}};d.set(l);let p=`in vec4 aA;in float aB;out vec3 vP,vN,vO;out vec4 vA;out float vB;${Ls}void main(){vec3 p=position,n=normal;vO=p;vA=aA;vB=aB;skin(p,n);vec4 w=modelMatrix*vec4(p,1.);vP=w.xyz;vN=mat3(modelMatrix)*n;gl_Position=projectionMatrix*viewMatrix*w;}`,v="in vec3 vP,vN,vO;in vec4 vA;in float vB;",m=rn({side:Ze,vs:p,fs:ja+v+`void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);FACE(gn,v) float fd=smoothstep(3.5,1.,d);vec3 n=normalize(gn+(n3(vO*34.).xyz-.5)*.05*fd+(n3(vO*vec3(9.,3.,9.)).xyz-.5)*.12);float u=vA.x*6.2832-3.1416,sd=9.;for(int i=0;i<4;i++){float s=(.34+.62*float(i))*mix(.80,1.,sat(vA.y)),e=abs(u)-s;if(abs(e)<abs(sd))sd=e;}sd*=.125;float gr=smoothstep(.0034,.0012,abs(sd))*smoothstep(4.,1.5,d);n=normalize(n+normalize(cross(vec3(0.,1.,0.),gn))*sign(u)*sign(sd)*-.30*gr);
 vec3 alb=mix(F_ROSE,F_PINK,smoothstep(.30,.95,vA.y)*.65+.1);vec2 q=vec2(u*.125/.036,vO.y/.050);q.y+=.5*mod(floor(q.x),2.);vec2 f=(fract(q)-.5)*vec2(.036,.050);float dk=smoothstep(.0015,-.0005,length(f)-.0062*(.72+.28*cos(atan(f.x,f.y)*5.)))*fd;alb=mix(alb,F_PALE,dk*.22);float ao=vB*(1.-.30*gr);vec3 T=normalize(vec3(0.,1.,0.)-gn*gn.y);oC=vec4(fabric(vP,n,gn,v,T,alb,ao,mix(.85,1.45,dk),.0)+sparkle(vO,n,v,sunNoSh(vP),perE(gn),d)*.16,1.);}`}),g=rn({side:Ze,vs:p,fs:ja+v+`void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);FACE(gn,v) float fd=smoothstep(3.,.9,d);float k=floor(vA.z+.5);vec3 T=normalize(vec3(0.,1.,0.)-gn*gn.y+1e-4);vec3 alb=F_PINK;vec3 n=normalize(gn+(n3(vO*40.).xyz-.5)*.06*fd);float gl=1.,tr=.1,ao=vB;
 if(k<1.5){alb=mix(F_PALE,F_PINK,.45+.25*n3(vO*11.).x);tr=.55;gl=.9;ao=max(ao,.62);{float tx=vA.x*6.28318,ph=tx*28.+1.1*sin(tx*5.+1.)+.8*sin(tx*9.+2.),am=(exp(-vA.y/.16)*smoothstep(0.,.02,vA.y)+.75*exp(-(1.-vA.y)/.12))*smoothstep(6.,2.5,d)*(.65+.5*sin(tx*3.+.7)*sin(tx*7.))*sat(1.6-fwidth(ph)*1.1);n=normalize(n+normalize(cross(vec3(0.,1.,0.),gn))*cos(ph)*am*.45);ao*=1.-.34*am*sat(.5-.5*sin(ph));}} // \u8896\uFF08\u8155\u3092\u4E0A\u3052\u308B\u3068\u713C\u304D\u8FBC\u307F\u306E\u9670\u304C\u5408\u308F\u306A\u304F\u306A\u308B\u306E\u3067\u6D45\u304F\u3059\u308B\uFF09
 else if(k<2.5){alb=mix(F_LILAC,F_PALE,.55);gl=1.35;tr=.05;} // \u5E2F
 else if(k<3.5){float hv=vA.y;alb=${Tt(.965,.012,60)};float net=smoothstep(.6,.95,weave(vec2(vA.x*62.8,hv*34.)))*smoothstep(2.2,.8,d);alb*=1.-.10*net;tr=.9;gl=.35;} // \u30EC\u30FC\u30B9
 else if(k<4.5){vec3 a=mix(${Tt(.91,.045,350)},${Tt(.86,.075,25)},smoothstep(.0,.5,vA.w));a=mix(a,${Tt(.88,.07,300)},smoothstep(.5,1.,vA.w));alb=mix(mix(a,F_ROSE,.55),a,smoothstep(.0,.55,vA.x));alb*=1.-.10*smoothstep(.35,.0,abs(fract(vA.y*5.)-.5));tr=.85;gl=.25;} // \u82B1\u3073\u3089
 else{alb=F_LEAF*mix(.8,1.12,smoothstep(.0,.35,abs(vA.y-.5)));tr=.5;gl=.4;}
 oC=vec4(fabric(vP,n,gn,v,T,alb,ao,gl,tr),1.);}`}),y=rn({side:Ze,vs:p,fs:ja+v+`void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 n=normalize(vN);if(dot(n,v)<0.)n=-n;vec3 sl=perSun(vP,n,5.),E=perE(n),r=reflect(-v,n);float ao=mix(.45,1.,vB),fw=smoothstep(1.2,5.,d);
 if(vA.z<.5){vec3 f=F_GOLD*vec3(1.03,1.10,.96);f+=(vec3(1.,.93,.80)-f)*pow(1.-sat(dot(n,v)),5.)*.30;vec3 e=envR(vP,r,mix(.20,.50,fw));e=mix(e,lum(e)*vec3(1.08,.98,.86),.7);oC=vec4(e*f*ao*mix(vec3(.50,.38,.25),vec3(1.9),smoothstep(-.35,.55,r.y))+F_GOLD*E*mix(.14,.42,fw)*ao+sl*F_GOLD*(specB(n,v,uSun,mix(.28,.6,fw))*9.+sat(dot(n,uSun))*.30),1.);}
 else{vec3 a=vA.w<.2?${Tt(.67,.205,2)}:vA.w<.5?${Tt(.76,.115,222)}:${Tt(.66,.175,312)};vec3 t=refract(-v,n,.6),e=envR(vP,reflect(t,normalize(v+n*.4)),.1);float tw=pow(max(0.,sin(uTime*.8+vO.x*90.+dot(v,vec3(23.,17.,11.)))),26.);oC=vec4(min(e*a*a*1.6+a*(E*.45+sl*.5)+envR(vP,r,.05)*F_S(.17,sat(dot(n,v)))*1.4+a*tw*1.6,vec3(5.)),1.);}}`}),A=`${Ls}void main(){vec3 p=position,n=normal;skin(p,n);gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.);}`,_={a:"aA",b:"aB"};t.add(t.sg("bodice",_),m,A),t.add(t.sg("trim",_),g,A),t.add(t.sg("gold",_),y);let T=264,M=36,x=new ae,S=new Float32Array((T+1)*M*4),P=new Uint16Array(T*(M-1)*6),E=Array.from({length:M},(W,rt)=>{let O=rt/(M-1);return O<.5?O*1.02:.51+(O-.5)*.98});for(let W=0,rt=0;W<M;W++)for(let O=0;O<=T;O++,rt+=4)S[rt]=O/T,S[rt+1]=E[W];for(let W=0,rt=0;W<M-1;W++)for(let O=0;O<T;O++){let st=W*(T+1)+O;P.set([st,st+T+1,st+1,st+1,st+T+1,st+T+2],rt),rt+=6}x.setAttribute("position",new se(S,4)),x.setIndex(new se(P,1));let N=cS(i,r),k=`texture(uFH,((p.xz-vec2(${ie.x0.toFixed(1)},${ie.z0.toFixed(1)}))/vec2(${ie.w.toFixed(1)},${ie.d.toFixed(1)})*vec2(${ie.W-1}.,${ie.H-1}.)+.5)/vec2(${ie.W}.,${ie.H}.)).r`,D={...d.sway,uFH:Pe.uFH};d.SV=N,d.u=D;let V=rn({uniforms:D,side:Ze,vs:N.replace("uniform","uniform sampler2D uFH;out vec3 vP,vN,vT;out vec2 vU;out float vH;uniform")+`void main(){vec3 p,n,t;float h;skirt(position.xy,0.,1.,p,n,t,h);{vec3 b=cl(vec2(position.x,1.));float y=${k}-.012;p.y+=smoothstep(.45,1.,position.y)*clamp(y-b.y,-.10,.07);}vP=p;vN=n;vT=t;vU=position.xy;vH=h;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);{vec4 c_=projectionMatrix*viewMatrix*vec4(p+normalize(p-cameraPosition)*(.023*(1.-.80*smoothstep(.84,.97,position.y))),1.);gl_Position.z=c_.z/c_.w*gl_Position.w;}}`,fs:ja+`in vec3 vP,vN,vT;in vec2 vU;in float vH;
 vec3 emb(vec2 uv){float x=uv.x*44.,y=(uv.y-.900)/.040,w=.012+fwidth(vU.y)/.040*.7,h=0.,m=0.,z=1.;float a=x*6.2832,s0=sin(a),dv=abs(y-.42*s0)/sqrt(1.+sq(1.427*cos(a)));{float q=sat(1.-dv/.052);m=smoothstep(-w,w,.052-dv);h=sqrt(q*(2.-q))*.0013;z=.5+.5*sin(x*165.+(y-.42*s0)*38.);}
  for(int k=0;k<2;k++){float c0=floor(x*2.+float(k)*.5)+.5-float(k)*.5;vec2 e=vec2((x*2.-c0)*.925,y-.42*sin(c0*3.1416));float sg=mod(floor(c0),2.)<.5?1.:-1.;vec2 l=vec2(e.x-.02,e.y+sg*.50);l=mat2(.83,.56*sg,-.56*sg,.83)*l;float hw=.150*(1.-sq(l.x/.37))*(1.+.35*l.x/.37),dl=hw-abs(l.y);if(abs(l.x)<.37){float ml=smoothstep(-w,w,dl);float q=sat(dl/max(hw,.02));float hl=(sqrt(q*(2.-q))*.0017+.0002)*(1.-.62*smoothstep(.022,.004,abs(l.y)));if(ml>.01&&hl*ml>h){h=hl*ml;z=.5+.5*sin((l.x+abs(l.y)*.9)*210.);z=mix(z,.15,smoothstep(.020,.006,abs(l.y))*.8);}m=max(m,ml);}
   float r=length(vec2(e.x,e.y-sg*.31));float mb=smoothstep(-w,w,.066-r);if(mb>.01){float q=sat(1.-r/.066),hb=sqrt(q*(2.-q))*.0024;if(hb>h){h=hb;z=.5+.5*sin(atan(e.x,e.y-sg*.31)*7.+r*90.);}m=max(m,mb);}}
  for(int k=0;k<2;k++){float c=k==0?.9535:.9760,rd=k==0?.0024:.0046,q=abs(uv.y-c),mm=smoothstep(rd+w*.025,rd-w*.025,q);if(mm>.01){h=max(h,sqrt(sat(1.-sq(q/rd)))*rd*.62);z=.5+.5*sin(uv.x*(k==0?4800.:2900.)+(uv.y-c)/rd*2.2);m=max(m,mm);}}
  float on=smoothstep(.838,.850,uv.y);return vec3(h*on,m*on,z);}
 void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);FACE(gn,v) vec3 T=normalize(vT);float fd=smoothstep(3.5,1.,d);vec3 nq=vec3(vU*vec2(24.,5.),1.);vec3 n=normalize(gn+(n3(nq).xyz-.5)*.10+(n3(nq*5.).xyz-.5)*.05*fd);
 float ao=mix(.30,1.,smoothstep(-1.15,.75,vH))*mix(.70,1.,smoothstep(0.,.10,vU.y));ao*=mix(1.,.35,bk);vec3 alb=mix(F_ROSE,F_PINK,smoothstep(.0,.55,vU.y));alb=mix(alb,F_PALE,smoothstep(.45,1.,vU.y)*.8);
 vec3 em=vec3(0.);if(vU.y>.835&&d<9.)em=emb(vU);ao*=1.-.34*smoothstep(.0016,.0004,abs(vU.y-.9905));vec3 c=fabric(vP,n,gn,v,T,alb,ao,1.1,.12*(1.-bk));vec3 sl=perSun(vP,gn,6.),E=perE(gn);
 if(em.y>.01){float tz=mix(1.,.62+.62*em.z,smoothstep(3.2,1.2,d));c=mix(c,(F_GOLD*E*.62*ao+envR(vP,reflect(-v,n),.35)*F_GOLD*.60*ao+sl*F_GOLD*(sat(dot(n,uSun))*.62+specB(n,v,uSun,.35)*4.))*tz,em.y);}
 c+=sparkle(vec3(vU.x*3.1,vU.y*1.02,.3),n,v,sl,E,d)*smoothstep(.15,.9,vU.y)*(1.-bk);oC=vec4(c,1.);}`}),H=new ve(x,V);H.frustumCulled=!1,e.add(H);let J=new ve(x,vr(N+"void main(){vec3 p,n,t;float h;skirt(position.xy,position.z,1.,p,n,t,h);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}",D,0));J.frustumCulled=!1,d.shadow.push(J);let F=new ae;{let W=s.f32("petal.p"),rt=s.f32("petal.a"),O=[0,1,2,4,7,10,13,16,19,22,25,28,30,31,32],st=[0,3,6,9,12,15,18,21,24,27,30,33,36,39,42,45,47,49,51,53],ht=16*O.length*st.length,Lt=new Float32Array(ht*4),mt=new Float32Array(ht*4),Nt=[],ue=0;for(let pt=0;pt<16;pt++){let kt=ue;for(let et of st)for(let gt of O){let dt=pt*1782+et*33+gt;Lt.set([W[dt*3],W[dt*3+1],W[dt*3+2],0],ue*4),mt.set(rt.subarray(dt*4,dt*4+4),ue*4),ue++}let Jt=O.length;for(let et=0;et<st.length-1;et++)for(let gt=0;gt<Jt-1;gt++){let dt=kt+et*Jt+gt;Nt.push(dt,dt+Jt,dt+1,dt+1,dt+Jt,dt+Jt+1)}}F.setAttribute("position",new se(Lt,4)),F.setAttribute("aA",new se(mt,4)),F.setIndex(Nt)}let K=N.replace("uniform","in vec4 aA;out vec3 vP,vN,vT;out vec4 vA;out float vH,vL;uniform")+`float hwP(float V,float w){return w*.125*1.055*pow(max(1.-pow(clamp((V-.55)/.45,0.,1.),1.8),0.),.70)*(1.-.10*V);}float edgeW(float e,float v){return smoothstep(.40,.86,e)*smoothstep(.05,.30,v)*smoothstep(.92,.66,v);}vec3 pp(vec2 d,out vec3 t,out float h){vec3 p,n;vec2 q=position.xy+d;float e=(aA.x*2.-1.);skirt(q,position.z+.0045*sin(q.y*9.+fract(aA.z)*22.)*smoothstep(.3,1.,abs(e))*smoothstep(.05,.45,aA.y)*(e>0.?1.:smoothstep(.55,.95,aA.y))/* \u4E0B\u306B\u3082\u3050\u308B\u5DE6\u306E\u7E01\u306F\u6CE2\u6253\u305F\u305B\u306A\u3044\uFF08\u4E0A\u306E\u82B1\u3073\u3089\u3078\u7A81\u304D\u629C\u3051\u3066\u767D\u3044\u5207\u308C\u7AEF\u306B\u306A\u308B\uFF09 */,.72,p,n,t,h);p+=n*step(1.,aA.z)*max(0.,.0115-h*.72*mix(.0062,.024,smoothstep(0.,1.,q.y)))*edgeW(e,aA.y)/* \u4E0A\u306B\u91CD\u306A\u308B\u7E01\u306F\u3001\u3072\u3060\u306E\u8C37\u3078\u843D\u3061\u305A\u306B\u6A4B\u3092\u6E21\u3059: \u91D1\u306E\u7E01\u304C\u5C71\u306E\u304B\u3052\u306B\u96A0\u308C\u3066\u9014\u5207\u308C\u306A\u3044 */;return p;}
void main(){vec3 t,t2;float h,h2;vec3 p=pp(vec2(0.),t,h),n;{vec3 q;skirt(position.xy,position.z,mix(.72,.34,step(1.,aA.z)*edgeW(aA.x*2.-1.,aA.y)),q,n,t2,h2);}float e=aA.x*2.-1.;vec3 S=normalize(cross(t,n));n=normalize(n-S*e*.34*smoothstep(.1,.9,aA.y)+t*.28*smoothstep(.75,1.,aA.y)*-1.);vP=p;vN=n;vT=t;vA=vec4(aA.xy,fract(aA.z)/.9,aA.w);vL=floor(aA.z);vH=h;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);{/* \u91CD\u306A\u308A\u306E\u9806\u756A: \u63FA\u308C\u3066\u5E03\u3069\u3046\u3057\u304C\u308F\u305A\u304B\u306B\u3081\u308A\u8FBC\u3093\u3067\u3082\u3001\u4E0A\u306E\u82B1\u3073\u3089\u304C\u5FC5\u305A\u624B\u524D\u306B\u63CF\u304B\u308C\u308B\u3088\u3046\u3001\u5965\u884C\u304D\u3060\u3051\u3092\u5C64\u3054\u3068\u306B\u6570\u30DF\u30EA\u305A\u3089\u3059\uFF08\u5F62\u306F\u52D5\u304B\u3055\u306A\u3044\uFF09 */vec4 c_=projectionMatrix*viewMatrix*vec4(p+normalize(p-cameraPosition)*((vL<.5?.015:.006)+(1.-e)*.0022-.024+(e<.3&&aA.y<.97?(vL<.5?.0035:.0085)*smoothstep(.002,-.007,e*hwP(aA.y,vL<.5?.6665:.551)-hwP(aA.y,vL<.5?.6665:.551)+.125):0.)/* \u96A3\u306E\u82B1\u3073\u3089\u306E\u4E0B\u306B\u5165\u3063\u3066\u3044\u308B\u6240\u306F\u3001\u3055\u3089\u306B\u5965\u3078: \u4E0B\u306E\u7E01\u304C\u4E0A\u306E\u5E03\u304B\u3089\u7D30\u3044\u7834\u7DDA\u306B\u306A\u3063\u3066\u9854\u3092\u51FA\u3055\u306A\u3044 */)/* \u5168\u4F53\u306F\u4E0B\u306E\u30B9\u30AB\u30FC\u30C8\u3088\u308A\u5FC5\u305A\u624B\u524D: \u3072\u3060\u304C\u82B1\u3073\u3089\u3092\u7A81\u304D\u629C\u3051\u3066\u7E01\u3092\u6B20\u304B\u3055\u306A\u3044 */,1.);gl_Position.z=c_.z/c_.w*gl_Position.w;}}`,j=rn({uniforms:D,side:Ze,vs:K,fs:ja+`in vec3 vP,vN,vT;in vec4 vA;in float vH,vL;float hwP(float V,float w){return w*.125*1.055*pow(max(1.-pow(clamp((V-.55)/.45,0.,1.),1.8),0.),.70)*(1.-.10*V);}void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);FACE(gn,v) vec3 T=normalize(vT);float e=vA.x*2.-1.,fd=smoothstep(3.5,1.,d),vein=sin(e*34.+sin(vA.y*6.)*e*5.);vec3 S=normalize(cross(T,gn));vec3 n=normalize(gn+S*vein*.035*fd+(n3(vec3(vA.xy*vec2(5.,8.),vA.z*7.)).xyz-.5)*.14);
 vec3 a0=vL<.5?F_PINK:F_PALE,a1=vL<.5?F_PALE:F_CREAM;vec3 alb=mix(a0,a1,smoothstep(.15,.85,vA.y));alb=mix(alb,F_LILAC,vA.z*.30);alb*=1.-.05*smoothstep(.2,1.,vein)*fd;float ao=mix(.50,1.,smoothstep(-1.1,.6,vH))*mix(.75,1.,smoothstep(.0,.12,vA.y));ao*=mix(1.,.6,bk);
 {float d0,V1=vA.y*1.404;if(vL<.5)d0=e*hwP(vA.y,.6665)-(hwP(vA.y,.6665)-.125);else d0=e*hwP(vA.y,.551)-(hwP(vA.y,.551)-.125);float sh=e<.3?exp(-max(d0,0.)*mix(95.,150.,vL))*smoothstep(.10,.35,vA.y)*step(-.012,d0):0.;if(vL<.5&&V1<1.05){float x=abs(e*hwP(vA.y,.6665)),g=.0625-hwP(V1,.551)-x;sh=max(sh,exp(-max(g,0.)*85.)*smoothstep(1.05,.9,V1));}ao*=1.-.50*sh;alb*=mix(vec3(1.),vec3(.86,.80,.90),sh);}
 float tg=e>0.?smoothstep(.04,.42,vA.y):smoothstep(.42,.74,vA.y),gm=smoothstep(.0062*tg+.0002,.0048*tg,vA.w)*step(.02,tg);vec3 c=fabric(vP,n,gn,v,T,alb,ao,.85,.75);vec3 E=perE(gn),sl=perSun(vP,gn,6.);
 c=mix(c,F_GOLD*(E*.62+sl*(sat(dot(n,uSun))*.7+specB(n,v,uSun,.35)*4.))+envR(vP,reflect(-v,n),.35)*F_GOLD*.62,gm*.94);c+=sparkle(vec3(vA.xy*vec2(.5,.7),vA.z),n,v,sl,E,d)*.7;oC=vec4(c,1.);}`}),B=new ve(F,j);B.frustumCulled=!1,e.add(B),d.meshes=[H,B];let q=s.geo("shoe");return d.shoes=[1,-1].map(W=>{let rt=new ve(q,rn({vs:"out vec3 vP,vN;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vN=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}",fs:ja+"in vec3 vP,vN;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN);oC=vec4(fabric(vP,n,n,v,vec3(0.,0.,1.),F_LILAC,.45,1.2,0.),1.);}"}));return rt.frustumCulled=!1,rt.position.set(W*.075,0,.05),e.add(rt),rt}),d}var pe=(s=0,t=0,e=0)=>new R(s,t,e),Mi=()=>new tn,rb=pe(1,0,0),$g=pe(0,1,0),ab=pe(0,0,1),Ge=(s,t,e)=>Math.max(t,Math.min(e,s));var Bi=s=>(s=Ge(s,0,1),s*s*(3-2*s));function Yg(s,t,e,n){let i=e.E,r=s.by,a=s.R,o={};a.bones.forEach((U,X)=>o[U]=pe(...a.J[X]));let c=s.root,l={x:.55,z:3.4,yaw:Math.PI,path:[],speed:0,act:"idle",tAct:0,smile:.62,smileT:.66,look:pe(.2,1.2,-4),lookT:pe(.2,1.2,-4),lookHold:3.4,joy:0,phase:0,reach:0,reachT:0,hand:pe(),wave:0,waveT:0,pose:0,ps:[1,0,0,0,0],poseHold:5,side:1,sd:1},h=[[[.082,.994,.234,.85,-.35,-.35,0,0,0,-.09],[-.088,.98,.19,-.85,-.35,-.35,0,0,0,-.07]],[[.236,.906,.204,.36,-.36,-.84,0,0,0,.27],[-.322,.897,.052,-.28,-.13,-.95,0,0,0,.33]],[[.318,.897,.084,.24,-.12,-.96,0,0,0,.29],[-.082,1.146,.172,-.62,-.78,-.05,0,0,0,-.05]],[[.32,.895,.062,.24,-.12,-.96,0,0,0,.27],[-.236,.908,.204,-.36,-.36,-.84,0,0,0,.29]],[[.268,.893,.16,.42,-.3,-.86,0,0,0,.24],[-.335,.892,.036,-.42,-.12,-.9,0,0,0,.22]]],f=e.f(i.clothInit(t.C,t.R),t.C*t.R*3),u=e.f(i.clothPin(),t.C*3),d=e.f(i.clothRestW(),t.R),p=e.f(i.clothV(),t.C*t.R*3),v=e.alloc(12),m=e.alloc(16),g=e.alloc(4),y=Mi(),A=new Yt,_=pe(),T=pe(),M=pe(),x=Mi(),S=Mi(),P=Mi(),E=new kn,N=.034;l.lifts=()=>"lr".split("").map(U=>[F[U].lk,F[U].lw].map(X=>+(X||0).toFixed(4)));let k=(U,X,St,I)=>I.setFromEuler(E.set(U,X,St,"YXZ")),D={};for(let U of a.bones)D[U]={q:Mi(),p:pe()};let V={};s.bones.forEach(U=>V[U.name]=U.parent&&U.parent.isBone?U.parent.name:null);let H=(U,X)=>{let St=V[U],I=r[U];D[U].q.copy(X),St?I.quaternion.copy(D[St].q).invert().multiply(X):I.quaternion.copy(X),St?D[U].p.copy(I.position).applyQuaternion(D[St].q).add(D[St].p):D[U].p.copy(I.position)},J=U=>{let X=V[U];X&&(D[U].q.copy(D[X].q).multiply(r[U].quaternion),D[U].p.copy(r[U].position).applyQuaternion(D[X].q).add(D[X].p))},F={l:{t:pe(.3,.86,.1),p:pe(1,-.2,-.6),h:Mi(),s:1},r:{t:pe(-.3,.86,.1),p:pe(-1,-.2,-.6),h:Mi(),s:-1}};for(let U of"lr")F[U].cur=F[U].t.clone(),F[U].hc=Mi(),F[U].curl=.35,F[U].cc=.35;let K=(U,X)=>U.copy(D.spine_03.q).multiply(F[X].hq0),j=U=>{let X=F[U],St="upperarm_"+U,I="lowerarm_"+U,Kt="hand_"+U,jt="clavicle_"+U,Ht=_.copy(r[St].position).applyQuaternion(D[jt].q).add(D[jt].p).clone(),ut=o[I].clone().sub(o[St]),xe=o[Kt].clone().sub(o[I]),Ft=ut.length(),Vt=xe.length(),b=X.cur.clone().clone().sub(Ht),G=b.length(),at=(Ft+Vt)*.985;G>at&&(b.multiplyScalar(at/G),G=at),G=Math.max(G,.12);let it=Ge((Ft*Ft+G*G-Vt*Vt)/(2*Ft*G),-1,1),xt=b.clone().normalize(),At=X.p.clone().addScaledVector(xt,-X.p.dot(xt)).normalize(),tt=Ht.clone().addScaledVector(xt,Ft*it).addScaledVector(At,Ft*Math.sqrt(1-it*it)),nt=Ht.clone().add(b),yt=ut.clone().normalize(),Pt=tt.clone().sub(Ht).normalize();x.setFromUnitVectors(yt,Pt);let L=xe.clone().normalize().applyQuaternion(x),Z=nt.clone().sub(tt).normalize(),ft=L.clone().addScaledVector(Pt,-L.dot(Pt)).normalize(),vt=Z.clone().addScaledVector(Pt,-Z.dot(Pt));if(vt.lengthSq()>1e-5){vt.normalize();let lt=Math.atan2(_.crossVectors(ft,vt).dot(Pt),ft.dot(vt));S.setFromAxisAngle(Pt,lt*Bi(vt.length())),x.premultiply(S)}H(St,x),L.copy(xe).normalize().applyQuaternion(x),S.setFromUnitVectors(L,Z),P.copy(S).multiply(x);let Mt=P.clone().multiply(X.hc);X.hw>.001&&Mt.slerp(K(X.hq,U),X.hw);{let lt=X.hd.clone().applyQuaternion(Mt),ee=Math.acos(Ge(lt.dot(Z),-1,1)),zt=.6-(U=="r"?.36:.22)*l.ps[4]*(1-Bi(l.wave));if(ee>zt){let pn=ee-zt,Cn=pn-.16*(1-Math.exp(-pn/.16));Mt.premultiply(S.setFromAxisAngle(lt.cross(Z).normalize(),Cn))}let _t=P.clone().invert().multiply(Mt),ne=xe.clone().normalize(),Le=2*Math.atan2(_t.x*ne.x+_t.y*ne.y+_t.z*ne.z,_t.w);Le=Math.atan2(Math.sin(Le),Math.cos(Le)),X.tw=(X.tw||0)+(Le-(X.tw||0))*.25,P.premultiply(S.setFromAxisAngle(Z,Ge(X.tw,-1.7,1.7)*.42))}H(I,P);{let lt=s.eb,ee=U=="l"?0:3,zt=Ge(Pt.dot(Z),-1,1),_t=Bi(Ge((Math.acos(zt)-.4)/1.15,0,1)),ne=x.clone().invert(),Le=Z.clone().addScaledVector(Pt,-zt).multiplyScalar(-1).normalize().applyQuaternion(ne),pn=Pt.clone().addScaledVector(Z,-zt).normalize().applyQuaternion(P.clone().invert()),Cn=ut.clone().normalize().add(xe.clone().normalize()).normalize(),Rn=Le.add(pn);Rn.addScaledVector(Cn,-Rn.dot(Cn));let ss=Rn.lengthSq()>1e-4;ss&&Rn.normalize(),lt[ee].set(o[I].x,o[I].y,o[I].z,ss?_t:0),lt[ee+1].set(Rn.x,Rn.y,Rn.z,0),lt[ee+2].set(Cn.x,Cn.y,Cn.z,0)}H(Kt,Mt);let Et=X.s;["index","middle","ring","pinky"].forEach((lt,ee)=>{let zt=X.cc*(1+ee*.22);for(let _t=1;_t<4;_t++){let ne=r[`${lt}_0${_t}_${U}`],Le=ht[U][lt];ne.quaternion.setFromAxisAngle(Le,-zt*[.75,1,.8][_t-1]*(ee==0&&_t==1?.6:1)),_t==1&&ne.quaternion.premultiply(S.setFromAxisAngle(ht[U].n,ht[U].ad[lt]*(2.35-1.72*X.sp)))}}),r["thumb_01_"+U].quaternion.setFromAxisAngle(ht[U].tx,ht[U].ta*(.4-.16*X.sp)).premultiply(S.setFromAxisAngle(ht[U].n,-Math.sign(ht[U].ad.index)*.34*(1-X.sp))),r["thumb_02_"+U].quaternion.setFromAxisAngle(ht[U].tx,.16+.35*X.cc)},B=["index_03","middle_03","ring_03","pinky_03","middle_02","ring_02","pinky_02","thumb_03"],q=pe(),W=pe(),rt=pe(),O=pe(),st=U=>{let X=f.a,St=t.C,I=Math.min(t.R-1,14);for(let Kt of"lr"){let jt=F[Kt],Ht=9,ut=0,xe=0,Ft=0;for(let C of B){let b=r[C+"_"+Kt];q.setFromMatrixPosition(b.matrixWorld),C[C.length-1]=="3"&&(rt.setFromMatrixPosition(b.parent.matrixWorld),q.addScaledVector(rt.sub(q),-.8));let G=1e9,at=0,it=0;for(let L=1;L<I;L++)for(let Z=0;Z<St;Z++){let ft=(L*St+Z)*3,vt=X[ft]-q.x,Mt=X[ft+1]-q.y,Et=X[ft+2]-q.z,Qt=vt*vt+Mt*Mt+Et*Et;Qt<G&&(G=Qt,at=Z,it=L)}if(G>.04)continue;let xt=(it*St+at)*3,At=(it*St+(at+St-1)%St)*3,tt=(it*St+(at+1)%St)*3,nt=((it-1)*St+at)*3,yt=((it+1)*St+at)*3;O.set(X[tt]-X[At],X[tt+1]-X[At+1],X[tt+2]-X[At+2]),rt.set(X[yt]-X[nt],X[yt+1]-X[nt+1],X[yt+2]-X[nt+2]),W.crossVectors(O,rt).normalize(),W.x*(X[xt]-l.x)+W.z*(X[xt+2]-l.z)+W.y*.25<0&&W.negate();let Pt=(q.x-X[xt])*W.x+(q.y-X[xt+1])*W.y+(q.z-X[xt+2])*W.z;Pt<Ht&&(Ht=Pt,ut=W.x,xe=W.y,Ft=W.z)}let Vt=Math.max(-.06,N-Ht);if(jt.lk=Ge((jt.lk||0)+Vt*Math.min(1,U*7),0,.11),jt.lw=Ht,jt.ln||(jt.ln=pe(0,0,1)),Ht<1){let C=Math.cos(l.yaw),b=Math.sin(l.yaw);W.set(ut*C-Ft*b,xe,ut*b+Ft*C),jt.ln.lerp(W,Math.min(1,U*5)).normalize()}}},ht={};for(let U of"lr"){ht[U]={};let X=o["hand_"+U],St=o["index_01_"+U],I=o["pinky_01_"+U],Kt=o["middle_01_"+U],jt=St.clone().sub(X).cross(I.clone().sub(X)).normalize();U=="r"&&jt.negate();for(let Vt of["index","middle","ring","pinky"]){let C=o[`${Vt}_02_${U}`].clone().sub(o[`${Vt}_01_${U}`]).normalize();ht[U][Vt]=C.clone().cross(jt).normalize()}ht[U].n=jt;let Ht=Vt=>o[`${Vt}_02_${U}`].clone().sub(o[`${Vt}_01_${U}`]).normalize(),ut=Ht("middle");ht[U].ad={};for(let Vt of["index","middle","ring","pinky"]){let C=Ht(Vt);ht[U].ad[Vt]=Math.atan2(jt.dot(C.clone().cross(ut)),C.dot(ut))*.62}let xe=Ht("thumb"),Ft=xe.clone().cross(ut);ht[U].ta=Math.asin(Math.min(1,Ft.length())),ht[U].tx=Ft.normalize(),F[U].sp=0}let Lt=U=>U.map(X=>pe(-X.x,X.y,X.z)),mt=[pe(.19,-.94,.27),pe(.93,.2,.3)],Nt=[pe(-.34,-.86,.38),pe(.38,.28,.88)],ue={l:[[pe(-.955,-.285,.02),pe(-.1,.12,1)],mt,mt,mt,Nt],r:[[pe(.945,-.315,.06),pe(-.06,.16,1)],[pe(-.28,-.9,.32),pe(-.86,.22,.42)],[pe(.8,.58,-.04),pe(-.05,.1,1)],Lt(mt),Lt(mt)]},pt=(U,X)=>{let St=X.clone().addScaledVector(U,-X.dot(U)).normalize(),I=U.clone().normalize();return new Yt().makeBasis(I,St,I.clone().cross(St))};for(let U of"lr"){let X=pt(o["middle_01_"+U].clone().sub(o["hand_"+U]).normalize(),ht[U].n),St=X.clone().invert();F[U].ri=St,F[U].hd=o["middle_01_"+U].clone().sub(o["hand_"+U]).normalize(),F[U].hqs=ue[U].map(I=>Mi().setFromRotationMatrix(pt(I[0].clone().normalize(),I[1]).multiply(St))),F[U].hq0=F[U].hqs[0].clone(),F[U].hw=0,F[U].hq=Mi()}l.fing=ht;let kt=[pe(),pe()],Jt=s.hc.map((U,X)=>({p:pe(),v:pe(),rest:pe(),init:!1,c:X/6|0,r:X%6}));for(let U of Jt){let X=U.c/12*6.2832-3.1416,St=U.r/5;U.fr=Bi((Math.cos(X)+.35)/.6);let I=.085+.05*St;U.rest.set(Math.sin(X)*I,1.5-.55*St,-.01+Math.cos(X)*I),U.out=pe(Math.sin(X),0,Math.cos(X)),U.front=Math.cos(X)>.3}l.place=()=>{c.position.set(l.x,0,l.z),c.quaternion.setFromAxisAngle($g,l.yaw),c.updateMatrixWorld(!0);let U=f.a;for(let X=0;X<t.C*t.R;X++)_.set(t.x0[X*3],t.x0[X*3+1],t.x0[X*3+2]).applyMatrix4(c.matrixWorld),U[X*3]=_.x,U[X*3+1]=_.y,U[X*3+2]=_.z;p.a.fill(0),d.a.set(t.rw),gt()};let et=new Yt().makeTranslation(-o.spine_01.x,-o.spine_01.y,-o.spine_01.z),gt=()=>{A.multiplyMatrices(r.spine_01.matrixWorld,et);let U=u.a;for(let X=0;X<t.C;X++)_.set(t.pin0[X*3],t.pin0[X*3+1],t.pin0[X*3+2]).applyMatrix4(A),U[X*3]=_.x,U[X*3+1]=_.y,U[X*3+2]=_.z};l.lookAt=(U,X,St,I=2.5)=>{l.lookT.set(U,X,St),l.lookHold=I},l.wv=0,l.greet=()=>{l.stop(),l.act="greet",l.tAct=0,l.waveT=1,l.smileT=1,l.joy=1},l.reachTo=(U,X,St,I=1)=>{l.act="reach",l.tAct=0,l.rT=I,l.rP=[U,X,St],l.lookAt(U,X,St,I+.6)},l.cheer=(U,X,St,I=3)=>{l.stop(),l.act="marvel",l.tAct=0,l.mT=I,l.rP=[U,X,St],l.smileT=1,l.joy=1},l.stop=()=>{l.goal=null};let dt=1.5,Ot=-1,wt=0,fe=pe();l.step=U=>{let X=n.time;l.tAct+=U,n.idle=(n.idle||0)+U;let St=null,I=0;if(l.goal){let ot=l.goal,bt=ot[0]-l.x,Se=ot[1]-l.z,me=Math.hypot(bt,Se),Be=ot[2]||.06;if(me<Be||(l.stuck||0)>.7){let be=ot[3];l.goal=null,l.stuck=0,be&&be()}else{let be=bt/me,Ue=Se/me;for(let ke of n.solids){if(ke.off)continue;let Ve=ke.x-l.x,Te=ke.z-l.z,ce=ke.r+.48,Pn=Ve*be+Te*Ue;if(Pn<0||Pn>Math.min(me+.3,2.4)||Math.hypot(ot[0]-ke.x,ot[1]-ke.z)<ce&&me<ce*1.3)continue;let Jn=-Ue,ai=be,rs=Ve*Jn+Te*ai;if(Math.abs(rs)<ce){let Ac=(1-Math.abs(rs)/ce)*1.9*(1-Pn/3.2),Wa=rs>0?-1:1;be+=Jn*Wa*Ac,Ue+=ai*Wa*Ac;let w=Math.hypot(be,Ue);be/=w,Ue/=w}}St=Math.atan2(be,Ue),I=Math.min(l.vmax||1.55,.3+me*1.15-(Be-.06)*.5),l.act!="walk"&&(l.act="walk",l.reachT=0,l.waveT=0)}}else l.act=="walk"&&(l.act="idle",l.tAct=0);if(!l.goal)if(l.act=="reach")St=Math.atan2(l.rP[0]-l.x,l.rP[2]-l.z),l.reachT=1,l.lookAt(...l.rP,.3),l.tAct>l.rT&&(l.act="idle",l.reachT=0,l.tAct=0);else if(l.act=="greet"){let ot=n.camera.position;St=Math.atan2(ot.x-l.x,ot.z-l.z),l.lookAt(ot.x,ot.y,ot.z,.5),l.tAct>2.4&&(l.waveT=0),l.tAct>3.4&&(l.act="idle",l.tAct=0)}else if(l.act=="marvel"){let ot=l.rP,bt=n.camera.position;St=Math.atan2(ot[0]-l.x,ot[2]-l.z),l.pose=2,l.poseHold=1.5;let me=l.tAct%4.2;me>2.4&&me<3.8?l.lookAt(bt.x,bt.y,bt.z,.3):l.lookAt(...ot,.3),l.tAct>l.mT&&(l.act="idle",l.tAct=0)}else l.act=="idle"&&l.face!=null&&(St=l.face);if(St!=null){let ot=St-l.yaw;ot=Math.atan2(Math.sin(ot),Math.cos(ot));let bt=l.goal?4.2:2.1,Se=Ge(ot*(l.goal?5.5:2.8),-bt,bt);l.yr=(l.yr||0)+(Se-(l.yr||0))*Math.min(1,U*9),l.yaw+=l.yr*U,I*=.12+.88*Bi(1.55-Math.abs(ot))}else l.yr=(l.yr||0)*Math.exp(-U*6),l.yaw+=l.yr*U;l.speed+=(I-l.speed)*Math.min(1,U*4.5),l.x+=Math.sin(l.yaw)*l.speed*U,l.z+=Math.cos(l.yaw)*l.speed*U;{let ot=l.x,bt=l.z;for(let Se=0;Se<2;Se++)for(let me of n.solids){if(me.off)continue;let Be=l.x-me.x,be=l.z-me.z,Ue=Math.hypot(Be,be),ke=me.r+.36;Ue<ke&&Ue>1e-4&&(l.x=me.x+Be/Ue*ke,l.z=me.z+be/Ue*ke)}if(l.x=Ge(l.x,-4.15,4.35),l.z=Ge(l.z,-5.9,6.2),l.goal){let Se=Math.hypot(l.x-(l.lx??l.x),l.z-(l.lz??l.z))/Math.max(U,.001);l.stuck=Se<.1&&l.speed>.25?(l.stuck||0)+U:Math.max(0,(l.stuck||0)-U*2)}l.lx=l.x,l.lz=l.z}let Kt=Ge(l.speed/.5,0,1),jt=Ge(Math.abs(l.yr)/1.6,0,1)*(1-Kt),Ht=Math.max(Kt,jt*.5);l.phase+=U*(8.3*l.speed/(1+.42*Math.max(0,l.speed-.3))+jt*4.6);let ut=Math.sin(l.phase),xe=Math.cos(l.phase);l.y=(l.y??0)+(Math.max(n.ground.floorAt(l.x,l.z),-.07)-.006-(l.y??0))*Math.min(1,U*8),c.position.set(l.x,l.y,l.z),c.quaternion.setFromAxisAngle($g,l.yaw);let Ft=Math.sin(X*1.55),Vt=Math.sin(X*.43)*(1-Kt)*.6+l.sd*(1-Kt)*1.15;(l.poseHold-=U)<0&&(l.poseHold=6+Math.random()*6,l.pose=(l.pose+1+(Math.random()*3|0))%4,Math.random()<.6&&(l.side=-l.side)),l.sd+=(l.side-l.sd)*Math.min(1,U*1.6);{let ot=Kt>.25?4:l.pose;for(let bt=0;bt<5;bt++)l.ps[bt]+=((bt==ot?1:0)-l.ps[bt])*Math.min(1,U*2.6)}l.reach+=(l.reachT-l.reach)*Math.min(1,U*2.4),l.wave+=(l.waveT-l.wave)*Math.min(1,U*4);let C=Bi(l.reach),b=Bi(l.wave);if(r.pelvis.position.copy(r.pelvis.userData.rest).add(_.set(ut*.038*Ht+Vt*.014,-.018*Ht+(.5+.5*Math.cos(2*l.phase))*.046*Ht+Ft*.0012,0)),H("pelvis",k(.012,-ut*.195*Ht,ut*.06*Ht-Vt*.022,x)),H("spine_01",k(.015+C*.06+Kt*.022,-ut*.04*Ht+(l.ty||0)*.26,ut*.01*Ht+Vt*.004,x)),H("spine_02",k(0+C*.1,ut*.1*Ht+(l.ty||0)*.36,Vt*.02-ut*.026*Ht,x)),H("spine_03",k(-.018-Ft*.01+C*.13+.01*Math.cos(2*l.phase)*Kt,ut*.235*Ht-C*.16+b*.05+(l.ty||0)*.38,Vt*.026-ut*.03*Ht,x)),(l.lookHold=(l.lookHold||0)-U)<0){l.lookHold=1.8+Math.random()*2.6;let ot=Math.random(),bt=n.interest&&n.interest();ot<.45?l.lookT.copy(n.camera.position):bt&&l.lookT.set(...bt),Kt>.3&&l.lookT.set(l.x+Math.sin(l.yaw)*4,1.25,l.z+Math.cos(l.yaw)*4)}l.look.lerp(l.lookT,1-Math.exp(-U*4)),_.copy(l.look).sub(T.set(l.x,1.46+l.y,l.z));let G=Math.hypot(_.x,_.z),at=Math.atan2(_.x,_.z)-l.yaw;at=Math.atan2(Math.sin(at),Math.cos(at));let it=Math.atan2(_.y,Math.max(G,.3)),xt=Math.abs(at)>2?0:1,At=Ge(at*.3*xt,-.44,.44)*(1-.6*Kt),tt=Ge((at*xt-At)*.66,-.62,.62),nt=Ge(it*.62,-.42,.28);l.ty=(l.ty||0)+(At-(l.ty||0))*Math.min(1,U*2.2),l.hy=(l.hy||0)+(tt-(l.hy||0))*Math.min(1,U*5),l.hp=(l.hp||0)+(nt-(l.hp||0))*Math.min(1,U*5);let yt=Math.sin(X*.31)*.035+l.joy*.06*Math.sin(X*1.1)-l.hy*.06;H("neck_01",k(-l.hp*.35+.02-Ft*.003,l.hy*.42,yt*.4,x)),H("head",k(-l.hp+Math.sin(X*.77)*.008,l.hy,yt,x)),(wt-=U)<0&&(wt=.5+Math.random()*1.6,fe.set((Math.random()-.5)*.06,(Math.random()-.5)*.035,0));let Pt=Ge(at*xt-l.hy*1.42-l.ty,-.2,.2)+fe.x,L=Ge(it-l.hp,-.32,.25)+fe.y;s.gaze.x+=(Pt-s.gaze.x)*Math.min(1,U*22),s.gaze.y+=(L-s.gaze.y)*Math.min(1,U*22),(dt-=U)<0&&(Ot=0,dt=2.2+Math.random()*3.6,Math.random()<.15&&(dt=.28));let Z=0;if(Ot>=0){Ot+=U;let ot=Ot/.2;Z=ot<.38?Bi(ot/.38):1-Bi((ot-.38)/.62),ot>1&&(Ot=-1,Z=0)}Z=Math.max(Z,Ge(-s.gaze.y*1.05+.09,.05,.36));{let ot=n.camera.position;l.far=Bi(Ge((Math.hypot(ot.x-l.x,ot.y-1.45,ot.z-l.z)-1.7)/2.8,0,1))}l.smileT+=(.6-l.smileT)*Math.min(1,U*.22),l.smile+=(l.smileT-l.smile)*Math.min(1,U*3.2),l.joy*=Math.exp(-U*.3),s.mo.set(Ge(Math.max(Z,.158+.07*l.smile-(l.far||0)*.06),-.25,1),l.smile*(1+.22*l.joy),l.joy*.14,l.joy*.16+0*Ft);let ft="spine_03",vt=D[ft];for(let ot of"lr"){let bt=F[ot],Se=bt.s;H("clavicle_"+ot,x.copy(vt.q).multiply(k(0,0,Se*(.03+Ft*.008+(ot=="r"?b*.16:0)),S)));let me=(ot=="l"?-1:1)*Math.sin(l.phase-.22)*(ot=="r"?.125:.022)*Kt;_.set(Se*.003*Ft+ut*.012*Kt+(ot=="r"?Math.max(0,me)*.55:0),.004*Ft-(ot=="r"?-Math.max(0,me)*.34-Math.max(0,-me)*.1:Math.abs(me)*.1)+(ot=="l"?.012*Math.cos(2*l.phase)*Kt:0),me+.012*Kt+.006*Math.sin(X*.6+Se)),bt.p.set(0,0,0);let Be=.05*Math.sin(X*.5+Se),be=0,Ue=0,ke=0;for(let Ve=0;Ve<5;Ve++){let Te=l.ps[Ve],ce=h[Ve][ot=="l"?0:1];_.x+=ce[0]*Te,_.y+=ce[1]*Te,_.z+=ce[2]*Te,bt.p.x+=ce[3]*Te,bt.p.y+=ce[4]*Te,bt.p.z+=ce[5]*Te,be+=ce[6]*Te,Ue+=ce[7]*Te,ke+=ce[8]*Te,Be+=ce[9]*Te}if(bt.sp+=((ot=="r"?b:0)-bt.sp)*Math.min(1,U*6),k(be,Ue,ke,bt.h),ot=="r"){if(C>0){let Ve=M.set(-.17,1.17+.012*Math.sin(X*1.7),.46);_.lerp(Ve,C),_.y+=Math.sin(C*3.1416)*.04,bt.p.lerp(T.set(-.8,-.75,-.1),C),P.copy(bt.h),k(-.42,.1,.1,S),bt.h.copy(P.slerp(S,C)),Be+=(.12-Be)*C}if(b>0){let Ve=Math.sin(X*7.2)*b;M.set(-.305+Ve*.04,1.345,.185),_.lerp(M,b),bt.p.lerp(T.set(-.75,-.95,-.1),b),bt.wq=(bt.wq||Mi()).setFromRotationMatrix(pt(pe(-.1+Ve*.3,.97,.1),pe(.18,.1,-1)).multiply(bt.ri)),Be+=(.1-Be)*b}}else b>0&&(_.z-=.058*b*l.ps[0]),C>0&&(M.set(.17,1.02,.22),_.lerp(M,C*.8),bt.p.lerp(T.set(.9,-.5,-.3),C));_.sub(o[ft]).applyQuaternion(vt.q).add(vt.p),bt.lk>0&&_.addScaledVector(bt.ln,bt.lk),bt.cur.lerp(_,1-Math.exp(-U*11)),bt.hc.slerp(bt.h,1-Math.exp(-U*10)),bt.cc+=(Be-bt.cc)*Math.min(1,U*6);{let Ve=0;for(let Te=0;Te<5;Te++){let ce=l.ps[Te];ce<.002||(Ve+=ce,Ve==ce?bt.hq0.copy(bt.hqs[Te]):bt.hq0.slerp(bt.hqs[Te],ce/Ve))}ot=="l"&&C>0&&bt.hq0.slerp(bt.hqs[0],C),ot=="r"&&b>0&&bt.hq0.slerp(bt.wq,b)}bt.hw=ot=="r"?1-C:1,j(ot)}c.updateMatrixWorld(!0),l.handW=r.middle_01_r.getWorldPosition(l.handW||pe()),t.shoes.forEach((ot,bt)=>{let Se=bt?-1:1,me=l.phase+(bt?Math.PI:0);t.sway.uKnee.value[bt].set(l.x,l.z,l.yaw+Se*.3,.105*Kt*Math.max(0,Math.sin(me+.25))**1.3),bt||t.sway.uSwg.value.set(l.phase-.55,Ht,l.yaw),ot.position.set(Se*.072,Math.max(0,Math.cos(me))*.045*Ht+.002,.055+Math.sin(me)*.21*Kt),ot.rotation.set(Math.max(0,-Math.sin(me))*.35*Kt,0,0),ot.updateMatrixWorld()});let Mt=r.head.matrixWorld,Et=o.head,Qt=r.head.getWorldQuaternion(x),lt=S.copy(Qt).invert(),ee=.01*Math.sin(X*.9)+.006*Math.sin(X*2.3+1),zt=r.spine_03.getWorldQuaternion(P),_t=A.multiplyMatrices(r.spine_03.matrixWorld,new Yt().makeTranslation(-o.spine_03.x,-o.spine_03.y,-o.spine_03.z));l.hv=(l.hv||pe()).copy(c.position),l.h0?l.hv.sub(l.h0):l.hv.set(0,0,0),(l.h0=l.h0||pe()).copy(c.position),l.hv.lengthSq()>.04&&l.hv.set(0,0,0),["l","r"].forEach((ot,bt)=>kt[bt].copy(o["lowerarm_"+ot]).sub(o["upperarm_"+ot]).multiplyScalar(.26).applyMatrix4(r["upperarm_"+ot].matrixWorld)),kt.forEach((ot,bt)=>s.puf[bt].set(ot.x,ot.y,ot.z,.111)),s.pufb.set(0,0,-1).transformDirection(_t);for(let ot of Jt){if(!ot.r)continue;ot.p.addScaledVector(l.hv,.72);let bt=ot.r/5;_.copy(ot.rest).sub(Et).applyMatrix4(Mt),T.copy(ot.rest).applyMatrix4(_t);{let ce=Ge((ot.rest.y-1.265)/.16,0,1);_.lerp(T,1-ce*ce*(3-2*ce))}let Se=_.clone();_.x+=ee*bt*bt+.004*Math.sin(X*1.7+ot.c)*bt,_.z+=.006*Math.sin(X*1.2+ot.c*.7)*bt;{let ce=Math.pow(bt,1.25),Pn=Math.sin(l.phase-1.5*bt-.4)*.05*ce*Ht,Jn=(.036*Kt+.02*Math.cos(2*l.phase-2*bt)*Ht)*ce,ai=Math.cos(l.yaw),rs=Math.sin(l.yaw);_.x+=ai*Pn-rs*Jn,_.z+=-rs*Pn-ai*Jn,_.y+=.01*Math.cos(2*l.phase-1.6*bt)*ce*Ht}(!ot.init||ot.p.distanceToSquared(_)>.25)&&(ot.p.copy(_),ot.v.set(0,0,0),ot.init=!0);let me=95-66*bt,Be=8.5-5.3*bt,be=2,Ue=U/be;for(let ce=0;ce<be;ce++)ot.v.addScaledVector(M.copy(_).sub(ot.p),me*Ue).multiplyScalar(Math.exp(-Be*Ue)),ot.p.addScaledVector(ot.v,Ue);for(let ce of kt){M.copy(ot.p).sub(ce);let Pn=M.length(),Jn=.125;if(Pn<Jn&&Pn>1e-4){M.multiplyScalar(1/Pn),ot.front?M.addScaledVector(s.pufb,-.55).addScaledVector(T.copy(kt[ce===kt[0]?1:0]).sub(ce).normalize(),1.15):M.addScaledVector(s.pufb,1.02),M.normalize();let ai=(ot.p.x-ce.x)*M.x+(ot.p.y-ce.y)*M.y+(ot.p.z-ce.z)*M.z;ot.p.addScaledVector(M,(-ai+Math.sqrt(Math.max(0,ai*ai+Jn*Jn-Pn*Pn)))*.8)}}let ke=s.hc[ot.c*6+ot.r];ke.copy(ot.p).sub(Se);let Ve=(ot.front?.06:.085)*bt;{let ce=ke.length();ce>1e-5&&ke.multiplyScalar(Ve*Math.tanh(ce/Ve)/ce)}M.copy(ot.out).applyQuaternion(zt);let Te=ke.dot(M);Te<-.004&&ke.addScaledVector(M,-.004-Te)}gt();let ne=v.a;ne.set([c.position.x+Math.sin(l.yaw)*t.cone[1]*.5,c.position.z+Math.cos(l.yaw)*t.cone[1]*.5,t.cone[2],t.cone[3],t.H+l.y,l.y,1]);{let ot=l.hoop||(l.hoop=[0,0,0,0,0,0]),bt=Math.sin(l.yaw)*l.speed,Se=Math.cos(l.yaw)*l.speed,me=-Math.sin(l.phase-.35)*.092*Ht,Be=-.04*Kt+.03*Math.cos(2*l.phase-.5)*Kt,be=Math.cos(l.yaw),Ue=Math.sin(l.yaw),ke=me*be+Be*Ue,Ve=-me*Ue+Be*be,Te=58,ce=Math.min(U,.04);ot[2]+=(Te*(ke-ot[0])-4.6*ot[2])*ce-(bt-ot[4])*.55,ot[3]+=(Te*(Ve-ot[1])-4.6*ot[3])*ce-(Se-ot[5])*.55,ot[0]=Ge(ot[0]+ot[2]*ce,-.13,.13),ot[1]=Ge(ot[1]+ot[3]*ce,-.13,.13),ot[4]=bt,ot[5]=Se,ne[7]=ot[0],ne[8]=ot[1]}let Le=Math.sin(l.yaw),pn=Math.cos(l.yaw),Cn=ut*.3*Kt,Rn=(.5+.5*Math.cos(l.phase-.9))*Kt,ss=(.5-.5*Math.cos(l.phase-.9))*Kt;Xt(0,.11,.5+.1*Rn,.19+Cn+.07*Rn,.175+.015*Rn),Xt(1,-.11,.5+.1*ss,.19-Cn+.07*ss,.175+.015*ss),Xt(2,.085,.2,.12+Cn*1.3,.16),Xt(3,-.085,.2,.12-Cn*1.3,.16),g.a.set([.25*Math.sin(X*.8),0,.18*Math.sin(X*.63+1)]),i.clothStep(Ge(U,1/120,1/40),4,t.rv,l.y-.042,v.p,I.p,4,g.p),t.set(f.a),st(U);{let ot=0,bt=0,Se=0,me=f.a,Be=(t.R-1)*t.C;for(let be=0;be<t.C;be++)ot+=me[(Be+be)*3]/t.C,bt+=me[(Be+be)*3+2]/t.C;for(let be=0;be<t.C;be++)Se+=Math.hypot(me[(Be+be)*3]-ot,me[(Be+be)*3+2]-bt)/t.C;l.hem=[ot,bt,Se],n.occ[0].set(ot,l.y+.16,bt,.46),n.occ[1].set(ot,l.y+.02,bt,.4)}};let Xt=(U,X,St,I,Kt)=>{let jt=Math.cos(l.yaw),Ht=Math.sin(l.yaw);m.a.set([l.x+X*jt+I*Ht,St+l.y,l.z-X*Ht+I*jt,Kt],U*4)};return l.init=()=>{for(let U of a.bones)V[U]?J(U):D[U].p.copy(r[U].position);l.place();for(let U=0;U<40;U++)l.step(1/60)},l.pick=(U,X)=>{let St=1e9;for(let I=.2;I<1.6;I+=.1){let Kt=I>1?.17:.2+.3*(1-I),jt=l.x-U.x,Ht=I-U.y,ut=l.z-U.z,xe=jt*X.x+Ht*X.y+ut*X.z;Math.sqrt(Math.max(0,jt*jt+Ht*Ht+ut*ut-xe*xe))<Kt&&(St=Math.min(St,xe-Kt))}return St<1e8?St:-1},l}var Zg=fp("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IA8qAgCTIBmUQwAAgMCXQwAAgECWOAIAIA8gDioCADgCACAOQQRqIQ4gD0EEaiEPIBFBBGohESANQX9qIg0NAAsLIDNBAWoiMyABRw0ACwsLCzcBAEGACAswAQAAAAAAAAABAAAA/////wAAAAABAAAAAQAAAAEAAAAAAIA/AACAP4EENT+BBDU/AKICBG5hbWUACQhzaW0ud2FzbQHvARgABWFsbG9jAQhtZWx0SW5pdAIIbWVsdFRyZWUDCG1lbHRQb3NlBAhtZWx0U3RlcAUJbWVsdFNoYXBlBghtZWx0UGljawcMbWVsdERyaXBTaXRlCAl3YXRlckluaXQJBndhdGVyRAoGd2F0ZXJNCwZ3YXRlclYMBndhdGVyUw0Id2F0ZXJBZGQOCXdhdGVyU3RlcA8Jd2F0ZXJTb2FrEAZ0b0hhbGYRCXBhY2tXYXRlchIIcGFja0Zsb3cTCWNsb3RoSW5pdBQKY2xvdGhSZXN0VxUIY2xvdGhQaW4WBmNsb3RoVhcJY2xvdGhTdGVwBxIBAA9fX3N0YWNrX3BvaW50ZXIJCgEABy5yb2RhdGEAOAlwcm9kdWNlcnMBDHByb2Nlc3NlZC1ieQEMVWJ1bnR1IGNsYW5nETE4LjEuMyAoMXVidW50dTEpADkPdGFyZ2V0X2ZlYXR1cmVzAysLYnVsay1tZW1vcnkrD211dGFibGUtZ2xvYmFscysIc2lnbi1leHQ=");async function Jg(){let{instance:{exports:s}}=await WebAssembly.instantiate(Zg,{}),t={E:s,f:(e,n)=>({p:e,n,get a(){return(!this._a||this._a.buffer!==s.memory.buffer)&&(this._a=new Float32Array(s.memory.buffer,e,n)),this._a}}),u:(e,n)=>({p:e,n,get a(){return(!this._a||this._a.buffer!==s.memory.buffer)&&(this._a=new Uint32Array(s.memory.buffer,e,n)),this._a}}),h:(e,n)=>({p:e,n,get a(){return(!this._a||this._a.buffer!==s.memory.buffer)&&(this._a=new Uint16Array(s.memory.buffer,e,n)),this._a}})};return t.alloc=e=>t.f(s.alloc(e*4),e),t}var uS=new URLSearchParams(location.search),Kg=uS.has("shot"),fS=document.getElementById("c"),_n=new vc({canvas:fS,antialias:!1,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:Kg,stencil:!1,depth:!1});_n.outputColorSpace=ps;_n.toneMapping=$n;_n.info.autoReset=!1;var Ns=new Ke(48,1,.08,40),le={time:0,scene:new Wn,res:1,camera:Ns,r:_n},_r,hp,cp=1,sf=1;function dS(){let s=Math.min(devicePixelRatio||1,2),t=innerWidth,e=innerHeight,n=Kg?s:Math.min(s,1.5)*le.res;_n.setPixelRatio(1),_n.setSize(Math.round(t*n),Math.round(e*n),!1),cp=_n.domElement.width,sf=_n.domElement.height,_r&&_r.dispose(),_r&&_r.dispose(),_r=new Ye(cp,sf,{type:sn,samples:4}),hp.size(cp,sf),Ns.aspect=t/e,Ns.updateProjectionMatrix()}le.step=s=>{le.time+=s,Pe.uTime.value=le.time,le.actor.step(s),le.ground.step(s),le.probe(le.actor.x,1.15,le.actor.z,Pe.uSH.value)};le.render=()=>{Pe.uTime.value=le.time,le.P&&(le.P.px.value=2*Math.tan(Ns.fov*Math.PI/360)/sf),_n.info.reset(),le.sh.render(),gr.value=1,_n.setRenderTarget(_r),_n.setClearColor(16777215,1),_n.clear(),_n.render(le.scene,Ns),hp.render(_r,Ns),_n.setRenderTarget(null)};async function pS(){let s=await op("room");Pe.uN3.value=Mg(),Pe.uSn.value=Sg(),le.probe=Gg(s),hp=Vg(_n),le.sh=Hg(_n),le.room=Fg(s),le.scene.add(le.room.group),le.ground=zg(s),le.scene.add(le.ground.group);for(let r of le.room.shadow)le.sh.stat.add(r);le.sh.bake(),le.sh.render(),le.probe(0,1.2,1,Pe.uSH.value),jg(_n,le.scene,[le.ground.water]),dS();let[t,e]=await Promise.all([op("princess"),Jg()]);le.occ=Pe.uOcc.value,le.solids=[...le.room.pilB.map(r=>({x:r.x,z:r.z,r:r.r*1.1})),...Ga.map(r=>({x:r.x,z:r.z,r:r.R,s:r.n}))],le.occ[2].set(0,-50,0,.01);let n=le.P=qg(t),i=new fn;le.D=Xg(t,n,n.root);for(let r of le.D.meshes)i.add(r);le.scene.add(n.root,i),le.actor=Yg(n,le.D,e,le),le.actor.init(),le.sh.dyn.add(n.sroot,...le.D.shadow),Ns.position.set(0,1.75,6),Ns.lookAt(0,1.3,-2),le.T=ri,le.U=Pe,le.PAL=tp,window.__game=le,le.ready=!0,le.render(),document.getElementById("wait").style.opacity=0}pS().catch(s=>{console.error(s),window.__err=String(s&&s.stack||s)});})();
