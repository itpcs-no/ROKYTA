import * as T from 'three';
import {createWalker} from './avatar.js';
import {exteriorHeight} from './project-geometry.js';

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
