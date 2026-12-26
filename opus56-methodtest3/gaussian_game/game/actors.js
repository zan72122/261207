// 動くものの名簿。ゲーム本体と semantics.json の両方が、この一つの表から作られる
'use strict';
const LIMIT={butterfly:30,petal:150,ripple:16,drip:9};
const ACTORS=[
 {type:'princess',n:1,position:[.30,0,2.55],half:[.5,.83,.5],movable:true,interact:'tap',collision:'capsule'},
 {type:'water_orb',n:1,position:[.30,1.05,2.2],half:[.08,.08,.08],movable:true,interact:'carry',collision:'none'},
 {type:'dew_drop',n:LIMIT.drip,at:'drips',half:[.034,.05,.034],movable:true,interact:'catch',collision:'hands_floor'},
 {type:'butterfly',n:LIMIT.butterfly,position:[0,1.5,0],half:[3.2,1.6,8],movable:true,interact:'tap',collision:'none'},
 {type:'falling_petals',n:1,position:[0,1.7,-1.3],half:[3.3,1.7,7.5],movable:true,interact:'none',collision:'floor'},
 {type:'floor_ripple',n:LIMIT.ripple,position:[0,0,-1.3],half:[1.55,.01,7.5],movable:true,interact:'none',collision:'none'},
 {type:'rainbow',n:1,position:[0,20,-40],half:[25,20,1],movable:false,interact:'none',collision:'none'},
 {type:'rain_shower',n:1,position:[0,2.4,-1.3],half:[1.55,2.4,7.5],movable:true,interact:'none',collision:'none'},
];
