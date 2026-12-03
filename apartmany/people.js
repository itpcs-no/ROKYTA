import * as T from 'three';
import {createWalker} from './avatar.js';
import {exteriorHeight} from './project-geometry.js';
import {serviceShed} from './site-layout.js';

// Residents and visitors that give the site scale: some stand, some stroll
// back and forth along the paths. They use the articulated walker figure in
// varied clothing, skin and hair tones, and scale (1.62–1.88 m).
const LOOKS=[
 {jacket:0x7a2e2e,jeans:0x2d3440,hair:0x1e1712,skin:0xb98468},{jacket:0xd9d4c7,jeans:0x404a5a,hair:0x6b4a2b,skin:0xe2b89c},
 {jacket:0x2f5d4a,jeans:0x2a2a2a,hair:0x2b211b,skin:0x8d5a3c},{jacket:0x3b4a6b,jeans:0x8a7a62,hair:0xb89a6a,skin:0xf0c8ad},
 {jacket:0x9a6b2f,jeans:0x30363f,hair:0x111111,skin:0xc89070},{jacket:0x5b5f66,jeans:0x23324d,hair:0x8a8a86,skin:0xe8c2a6},
 {jacket:0xb04f63,jeans:0x2c2c34,hair:0x3a2414,skin:0xd9a88a},{jacket:0x1f2a33,jeans:0x5a6b7d,hair:0x50382a,skin:0xa8744f}
];
const PLACES=[
 // [x,z,heading] standing, or {from,to,speed} walking
 [-33.6,-36.5,1.9],[-41.2,-29.4,-1.2],[-16.3,-27.6,.4],[18.6,-28.4,-2.6],[-1.4,17.6,-1.57],[-21.5,7.5,2.4],
 {from:[-30,-7.6],to:[24,-7.6],speed:1.15},{from:[-27,4],to:[-18,15],speed:1.0},{from:[0,-47],to:[0,-32],speed:1.25},{from:[-44,-6],to:[-36,-6],speed:.9}
];

const LOOKS2=[
 {jacket:0x3f6f8f,jeans:0x2b3138,hair:0x2a1d14,skin:0xe6bd9f},
 {jacket:0xe8d9c0,jeans:0x6a7a8c,hair:0x6a4224,skin:0xd9a98a,skirt:0x4a5a6a,longHair:1},
 {jacket:0xc2573b,jeans:0x33363d,hair:0x161210,skin:0x9a6444},
 {jacket:0x6d8a5c,jeans:0x3a3228,hair:0xcdbb96,skin:0xf1cfb6,skirt:0x2e3a30,longHair:1},
 {jacket:0x2c2f36,jeans:0x464b55,hair:0x7f7f7a,skin:0xe3b99b},
 {jacket:0xf0ece2,jeans:0x2a3f66,hair:0x20160f,skin:0xc78f6e,longHair:1},
 {jacket:0xb8892f,jeans:0x2a2a2a,hair:0x5b3a1f,skin:0xefc6a8},
 {jacket:0x7a3b52,jeans:0x2d2d33,hair:0x2b1f18,skin:0xb27a56,skirt:0x2d2530,longHair:1},
 {jacket:0x33557a,jeans:0x8a8f99,hair:0xe0cfa0,skin:0xf4d3bb},
 {jacket:0xd5693c,jeans:0x3b4660,hair:0x4a3020,skin:0xe3b394,longHair:1},
 {jacket:0x46494f,jeans:0x1f2733,hair:0x8e8e8a,skin:0xdfb597,skirt:0x555a62,longHair:1}
];
const MORE=[
 [-24.0,-34.0,2.2,1,.97],[-22.9,-33.3,-.9,0,1.03],[-40.2,-24.5,.6,2,1.02],[8.5,-34.5,3.3,3,.96],
 [-9.0,-38.0,1.0,4,1.0],[-7.9,-37.2,-2.2,5,.97],[24.5,-35.0,-.4,6,1.04],
 [22.0,5.5,1.6,7,.98],[23.1,6.4,-1.7,0,1.01],[28.5,12.0,2.9,10,.94],
 [-24.5,10.5,-.6,2,1.0],[-18.5,8.0,2.0,3,.95],[-46.5,-6.0,.3,5,.99],[33.0,-5.5,-2.0,4,1.0],
 [-36.0,-16.0,.9,1,.98],[-38.5,-14.5,-2.3,6,1.02],
 {from:[-45,-4.5],to:[-12,-4.5],speed:.95,look:7,scale:.97},
 {from:[34,-5],to:[8,-5.5],speed:1.2,look:2,scale:1.03},
 {from:[-30,20],to:[-16,20],speed:.9,look:10,scale:.94},
 {from:[33,14],to:[18,10],speed:.85,look:4,scale:.99},
 {from:[-20,-30.7],to:[30,-30.7],speed:1.05,look:0,scale:1.03,phase:2},
 {from:[-20.4,-31.9],to:[29.6,-31.9],speed:1.05,look:1,scale:.96,phase:2.1},
 {from:[-19.2,-31.3],to:[30.8,-31.3],speed:1.05,look:8,scale:.6,phase:2.25},
 {from:[-21.3,-31.2],to:[28.7,-31.2],speed:1.05,look:9,scale:.7,phase:2.05}
];
export function addPeople(scene){
 const group=new T.Group();group.name='Ľudia v areáli';scene.add(group);
 // Seated and bathing figures keep their pose (no walk cycle).
 // Two residents sit on chairs in the front gardens of flats 1.03 and 1.06 (facing the building),
 // one bathes in the pool, one sits on the bench of the social pavilion.
 const CHAIR={w:.48,d:.46,h:.45};
 const SEATED=[
  {x:8.8,z:-27.13,h:Math.PI,ground:()=>exteriorHeight(8.8,-27.13),chair:true,look:4},
  {x:.05,z:-27.13,h:Math.PI,ground:()=>exteriorHeight(.05,-27.13),chair:true,look:1},
  {x:-59.42,z:-25.3,h:-Math.PI/2,ground:()=>serviceShed.base,chair:false,look:5}
 ];
 const BATHER={x:-37.4,z:-37,h:Math.PI/2,y:-1.5};
 const fixed=[];
 for(const q of SEATED){
  const w=createWalker(LOOKS[q.look]);group.add(w.root);
  w.root.position.set(q.x,q.ground(),q.z);w.root.rotation.y=q.h;w.sit(CHAIR.h);
  if(q.chair){
   const m=new T.MeshStandardMaterial({color:0x9c7650,roughness:.8});
   // Chair in the figure's frame: forward is local -z, the backrest is behind the person (+z).
   const seat=new T.Mesh(new T.BoxGeometry(CHAIR.w,.05,CHAIR.d),m);seat.position.set(0,CHAIR.h-.025,0);
   const back=new T.Mesh(new T.BoxGeometry(CHAIR.w,.5,.04),m);back.position.set(0,CHAIR.h+.25,.22);
   seat.castShadow=back.castShadow=true;w.root.add(seat,back);
   for(const dx of [-.2,.2])for(const dz of [-.2,.2]){const leg=new T.Mesh(new T.BoxGeometry(.035,CHAIR.h,.035),m);leg.position.set(dx,CHAIR.h/2,dz);w.root.add(leg)}
  }
  fixed.push(w);
 }
 {const w=createWalker(LOOKS[2]);group.add(w.root);w.root.position.set(BATHER.x,BATHER.y,BATHER.z);w.root.rotation.y=BATHER.h;w.animate(0,false);fixed.push(w)}
 const place=(w,p,i)=>{
  if(Array.isArray(p)){const [x,z,h]=p;w.root.position.set(x,exteriorHeight(x,z),z);w.root.rotation.y=h;w.animate(0,false);return {w,walking:false}}
  const len=Math.hypot(p.to[0]-p.from[0],p.to[1]-p.from[1]);return {w,walking:true,p,len,phase:p.phase??i*3.7};
 };
 const people=PLACES.map((p,i)=>{
  const w=createWalker(LOOKS[i%LOOKS.length]),s=.92+((i*37)%11)/40;w.root.scale.setScalar(s);group.add(w.root);
  return place(w,p,i);
 });
 MORE.forEach((p,i)=>{
  const look=Array.isArray(p)?p[3]:p.look,scale=Array.isArray(p)?p[4]:p.scale;
  const w=createWalker(LOOKS2[look]);w.root.scale.setScalar(scale);group.add(w.root);
  people.push(place(w,p,i+PLACES.length));
 });
 return {group,update(time){
  for(const o of people){if(!o.walking){o.w.animate(time,false);continue}
   const {p,len}=o,cycle=2*len/p.speed,t=((time+o.phase)%cycle)/cycle,forward=t<.5,u=forward?t*2:2-t*2;
   const x=p.from[0]+(p.to[0]-p.from[0])*u,z=p.from[1]+(p.to[1]-p.from[1])*u;
   o.w.root.position.set(x,exteriorHeight(x,z),z);
   const dx=(p.to[0]-p.from[0])*(forward?1:-1),dz=(p.to[1]-p.from[1])*(forward?1:-1);o.w.root.rotation.y=Math.atan2(-dx,-dz);
   o.w.animate(time,true);
  }
 }};
}
