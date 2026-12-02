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
 const people=PLACES.map((p,i)=>{
  const w=createWalker(LOOKS[i%LOOKS.length]),s=.92+((i*37)%11)/40;w.root.scale.setScalar(s);group.add(w.root);
  if(Array.isArray(p)){const [x,z,h]=p;w.root.position.set(x,exteriorHeight(x,z),z);w.root.rotation.y=h;w.animate(0,false);return {w,walking:false}}
  const len=Math.hypot(p.to[0]-p.from[0],p.to[1]-p.from[1]);return {w,walking:true,p,len,phase:i*3.7};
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
