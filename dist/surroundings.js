import * as T from 'three';
import {instancedTrees} from './ez-trees.js';
import {siteBoundary,inSitePolygon} from './site-layout.js';
import {roadPublicSouth,roadPublicNorth,roadLink,roadEast,inMeadow,distToRoads} from './region-map.js';

// Širšie okolie podľa leteckých záberov z roku 2007: otvorená lúka so šikmými pásmi kosenia na východe,
// súvislý les na západe a juhu, verejná cesta pred areálom pokračujúca ďalej do krajiny.
function meadowTexture(){
 const n=1024,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d');
 let seed=77;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 g.fillStyle='#7f9a55';g.fillRect(0,0,n,n);
 for(let i=0;i<260;i++){const x=rnd()*n,y=rnd()*n,r=30+rnd()*120,t=rnd();g.fillStyle=t<.4?'rgba(150,150,80,.10)':t<.7?'rgba(70,110,50,.12)':'rgba(190,175,110,.07)';g.beginPath();g.ellipse(x,y,r,r*(.4+rnd()*.6),rnd()*3,0,6.3);g.fill()}
 g.save();g.rotate(-.35);for(let y=-n;y<n*2;y+=26){g.fillStyle=(Math.round(y/26)%2)?'rgba(255,255,210,.05)':'rgba(30,60,20,.05)';g.fillRect(-n,y,n*3,13)}g.restore();
 const img=g.getImageData(0,0,n,n),d=img.data;for(let i=0;i<d.length;i+=4){const k=(rnd()-.5)*16;d[i]+=k;d[i+1]+=k;d[i+2]+=k*.7}g.putImageData(img,0,0);
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(7,7);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
}
export function buildSurroundings(){
 const root=new T.Group();root.name='Širšie okolie';
 // lúka až po horizont
 const geo=new T.PlaneGeometry(900,900);geo.rotateX(-Math.PI/2);
 const meadow=new T.Mesh(geo,new T.MeshStandardMaterial({map:meadowTexture(),roughness:1}));meadow.position.y=-.32;meadow.receiveShadow=true;meadow.name='Lúka okolo areálu';root.add(meadow);
 // cesty podľa mapy: verejná cesta na západe, druhá cesta z východnej strany areálu, spojka pri jazere
 const asphalt=new T.MeshStandardMaterial({color:0x4a4d4d,roughness:.92}),gravel=new T.MeshStandardMaterial({color:0x9a9488,roughness:1});
 const ribbon=(pts,w,mat,y)=>{for(let i=1;i<pts.length;i++){const [a,b]=pts[i-1],[c,d]=pts[i],len=Math.hypot(c-a,d-b);const m=new T.Mesh(new T.BoxGeometry(w,.08,len+w*.5),mat);m.position.set((a+c)/2,y,(b+d)/2);m.rotation.y=Math.atan2(c-a,d-b);m.receiveShadow=true;root.add(m)}};
 ribbon(roadPublicSouth,5.5,asphalt,-.02);ribbon(roadPublicNorth,5.5,asphalt,-.02);ribbon(roadLink,4,gravel,-.02);ribbon(roadEast,4.5,gravel,-.02);
 // rodinné domy na svahu za verejnou cestou (severozápad na mape)
 const wallM=new T.MeshStandardMaterial({color:0xe3ddd0,roughness:.9}),roofM=new T.MeshStandardMaterial({color:0x8a4b38,roughness:.85});
 for(const [x,z,w,d,r] of [[88,60,9,7,.3],[105,40,8,6,-.2],[120,72,10,7,.5],[128,28,8,7,0],[100,12,9,7,.2],[142,52,9,6,-.4],[78,82,8,6,.1],[150,12,8,7,.6]]){
  const g=new T.Group(),h=new T.Mesh(new T.BoxGeometry(w,3.4,d),wallM);h.position.y=1.7;h.castShadow=true;g.add(h);
  const rf=new T.Mesh(new T.CylinderGeometry(0,Math.hypot(w,d)*.62,2.3,4),roofM);rf.rotation.y=Math.PI/4+Math.atan2(d,w)-Math.PI/4;rf.scale.set(w/Math.hypot(w,d)*1.2,1,d/Math.hypot(w,d)*1.2);rf.position.y=4.5;rf.castShadow=true;g.add(rf);
  g.position.set(x,0,z);g.rotation.y=r;root.add(g)}
 // les: východ a sever súvislý, západ za cestou redší, juh pod jazerom; pasienka južne od areálu zostáva otvorená
 let seed=9031;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const ring=siteBoundary.flatMap(p=>p.points),trees=[];
 for(let i=0;i<30000&&trees.length<700;i++){
  const x=-300+rnd()*600,z=-420+rnd()*620+0;
  if(Math.abs(x)<100&&Math.abs(z)<92)continue;
  if(inSitePolygon(x,z,ring)||distToRoads(x,z)<8||inMeadow(x,z))continue;
  const east=x<-45,north=z>105,west=x>150||(x>60&&z<-190),housesZone=x>70&&x<165&&z>-5&&z<95;
  if(housesZone&&rnd()<.75)continue;
  const p=east?.95:north?.85:west?.6:z<-290?.8:.35;
  if(rnd()>p)continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<5))continue;
  trees.push({x,z,y:0,height:10+rnd()*10,rotation:rnd()*6.283,tint:rnd(),spread:.9+rnd()*.3});
 }
 root.add(instancedTrees(trees,'Les v diaľke'));
 return root;
}
