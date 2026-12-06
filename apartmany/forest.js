import * as T from 'three';
import {siteBoundary,inSitePolygon} from './site-layout.js';
import {instancedTrees} from './ez-trees.js';
import {inMeadow,distToRoads} from './region-map.js';

// Mixed deciduous forest around the site, as on the 2007 aerial photographs:
// a dense belt on the slopes south, west and north, open meadow to the north-east.
// Two instanced meshes (trunks, crowns) keep several hundred trees cheap.
export function buildForest(){
 const root=new T.Group();root.name='Les okolo areálu';
 let seed=4021;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const ring=siteBoundary.flatMap(p=>p.points);
 const segs=ring.slice(1).map((p,i)=>[ring[i],p]);
 const distance=(x,z)=>Math.min(...segs.map(([a,b])=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}));
 const trees=[];
 for(let i=0;i<7000&&trees.length<620;i++){
  const x=-102+rnd()*204,z=-92+rnd()*184;
  if(inSitePolygon(x,z,ring))continue;
  const d=distance(x,z);if(d<7)continue;
  if(Math.abs(x-51.5)<7.5||distToRoads(x,z)<7)continue; // cesty
  if(inMeadow(x,z))continue;                         // pasienka južne od areálu
  const density=Math.min(1,(d-7)/14)*(.75+.25*Math.sin(x*.09)*Math.cos(z*.07));
  if(rnd()>density)continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<4.6))continue;
  trees.push({x,z,h:11+rnd()*9,tone:rnd(),rot:rnd()*6.283});
 }
 root.add(instancedTrees(trees.map(t=>({x:t.x,z:t.z,y:0,height:t.h,rotation:t.rot,tint:t.tone,spread:.9+t.tone*.25})),'Les okolo areálu'));
 root.userData.count=trees.length;
 return root;
}
