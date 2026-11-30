import * as T from 'three';
import {surface} from './surface-materials.js';
import {westCellars as c,levelledLawn as L,cellars} from './parking-layout.js';
import {leafSkin} from './ez-trees.js';

// Storage cellars 15–30 under the levelled former lower lawn. Two rows of eight
// units face a 1.8 m corridor; the corridor opens to the cellar courtyard at
// the same floor level as the existing row (no steps). The top is lawn at the
// height of the west garden, so the old retaining wall in the garden is gone;
// the new outer face along the curved road carries a railing and a hedge.
const OUT=.25,IN=.14,inner0=c.z0+OUT,inner1=c.z1-OUT,pitch=(inner1-inner0)/c.count;
export const westCellarUnits=[];
for(let side=0;side<2;side++)for(let i=0;i<c.count;i++){
 const z0=inner0+i*pitch,z1=z0+pitch,x0=side?c.corridor.x1+IN/2:c.x0+OUT,x1=side?c.x1-OUT:c.corridor.x0-IN/2;
 westCellarUnits.push({number:c.firstNumber+side*c.count+i,side,x0,x1,z0,z1,door:(z0+z1)/2,area:(x1-x0)*(z1-z0)});
}
const walls=[];
export function westCellarBarrierAt(x,z,y){
 if(y===undefined||y>c.ceiling-.2||y<-.5)return false;
 return walls.some(w=>x>w[0]-.12&&x<w[2]+.12&&z>w[1]-.12&&z<w[3]+.12);
}
export function buildWestCellars(){
 const g=new T.Group();g.name='Pivničné kobky 15–30 pod zarovnaným trávnikom';walls.length=0;
 const white=surface('plaster'),concrete=surface('concrete'),paving=surface('paving'),lawn=surface('grass');
 const metal=new T.MeshStandardMaterial({color:0x414d50,metalness:.58,roughness:.4}),doorMat=new T.MeshStandardMaterial({color:0x8d969a,metalness:.45,roughness:.45});
 const lamp=new T.MeshStandardMaterial({color:0xffefcc,emissive:0xffdfab,emissiveIntensity:1.2,roughness:.6}),hedge=new T.MeshStandardMaterial({color:0x3f5f31,roughness:.95});
 const wood=surface('wood');
 const box=(name,x0,y0,z0,x1,y1,z1,m,solid=false)=>{const o=new T.Mesh(new T.BoxGeometry(x1-x0,y1-y0,z1-z0),m);o.position.set((x0+x1)/2,(y0+y1)/2,(z0+z1)/2);o.name=name;o.castShadow=!m.transparent;o.receiveShadow=true;g.add(o);if(solid)walls.push([x0,z0,x1,z1]);return o};
 const F=c.floor,C=c.ceiling,top=2.47;
 const label=(text,x,y,z,rotY,w=.42,h=.24)=>{const cv=document.createElement('canvas');cv.width=128;cv.height=72;const t=cv.getContext('2d');if(t){t.fillStyle='#2d3436';t.fillRect(0,0,128,72);t.fillStyle='#f2efe6';t.font='bold 44px system-ui,sans-serif';t.textAlign='center';t.textBaseline='middle';t.fillText(text,64,40)}
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:new T.CanvasTexture(cv),roughness:.6}));m.position.set(x,y,z);m.rotation.y=rotY;m.name='Číslo kobky '+text;g.add(m)};
 // Structure: slab, outer walls, roof slab.
 box('Podlaha kobiek',c.x0,F-.12,c.z0,c.x1,F,c.z1,concrete);
 box('Vonkajšia stena k ceste',c.x0,-.06,c.z0,c.x0+OUT,top,c.z1,white,true);
 box('Stena k zásypu',c.x1-OUT,F,c.z0,c.x1,top,c.z1,white,true);
 box('Severná stena',c.x0,-.06,c.z1-OUT,c.x1,top,c.z1,white,true);
 const doorHalf=.6,dc=(c.corridor.x0+c.corridor.x1)/2;
 box('Čelo k dvoru',c.x0,F,c.z0,dc-doorHalf,top,c.z0+OUT,white,true);box('Čelo k dvoru',dc+doorHalf,F,c.z0,c.x1,top,c.z0+OUT,white,true);box('Nadpražie',dc-doorHalf,F+2.15,c.z0,dc+doorHalf,top,c.z0+OUT,white);
 box('Strop kobiek',c.x0-.05,C,c.z0-.05,c.x1+.05,top,c.z1+.05,concrete);
 // Entrance: double steel door, canopy, sign.
 for(const s of [-1,1])box('Vstupné dvere do kobiek',dc+s*doorHalf/2-.29,F,c.z0+.11,dc+s*doorHalf/2+.29,F+2.12,c.z0+.15,doorMat);
 box('Strieška nad vstupom',dc-1.1,2.25,c.z0-1.1,dc+1.1,2.31,c.z0,metal);
 label('15–30',dc,2.0,c.z0-.01,Math.PI,.6,.3);
 // Corridor walls with one door per unit.
 for(const [side,x] of [[0,c.corridor.x0],[1,c.corridor.x1]]){
  const units=westCellarUnits.filter(u=>u.side===side);let start=inner0;
  for(const u of units){const d0=u.door-c.doorWidth/2,d1=u.door+c.doorWidth/2;
   box('Stena chodby',x-IN/2,F,start,x+IN/2,C,d0,white,true);box('Nadpražie',x-IN/2,F+c.doorHeight,d0,x+IN/2,C,d1,white);
   const face=side?-1:1;box('Dvere kobky',x-.02,F,d0+.03,x+.02,F+c.doorHeight-.02,d1-.03,doorMat);
   for(const z of [d0,d1])box('Zárubňa',x-.1,F,z-.03,x+.1,F+c.doorHeight,z+.03,metal);
   label(String(u.number),x+face*.105,F+1.75,u.door+.28,face>0?Math.PI/2:-Math.PI/2,.3,.18);
   start=d1;
   // Shelving on the back wall of each unit.
   const bx=side?u.x1-.25:u.x0+.25;for(const y of [.45,1.05,1.65])box('Regál',bx-.22,F+y,u.z0+.25,bx+.22,F+y+.04,u.z1-.25,wood);
  }
  box('Stena chodby',x-IN/2,F,start,x+IN/2,C,inner1,white,true);
  // Partitions between units.
  for(let i=1;i<c.count;i++){const z=inner0+i*pitch;box('Priečka medzi kobkami',side?x+IN/2:c.x0+OUT,F,z-IN/2,side?c.x1-OUT:x-IN/2,C,z+IN/2,white,true)}
 }
 for(let z=inner0+1;z<inner1;z+=3.3)box('Svietidlo chodby',dc-.08,C-.05,z-.5,dc+.08,C,z+.5,lamp);
 // Levelled lawn over the cellars and over the strip up to the west garden.
 box('Zásyp medzi kobkami a záhradou',c.x1,-.06,cellars.back,L.x1,top,L.z1,surface('concrete'));
 box('Trávnik na streche kobiek',L.x0,top,L.z0,c.x1,2.55,L.z1,lawn);box('Trávnik nad zásypom',c.x1,top,cellars.back,L.x1,2.55,L.z1,lawn);
 box('Oporná stena k ceste',c.x1,-.06,L.z1-OUT,L.x1,top,L.z1,white);
 // Coping, railing and hedge along the open edges.
 const rail=(x0,z0,x1,z1)=>{const len=Math.hypot(x1-x0,z1-z0),n=Math.ceil(len/1.5);box('Atika',Math.min(x0,x1)-.15,top,Math.min(z0,z1)-.15,Math.max(x0,x1)+.15,top+.12,Math.max(z0,z1)+.15,white);
  box('Zábradlie',Math.min(x0,x1)-.02,top+1.05,Math.min(z0,z1)-.02,Math.max(x0,x1)+.02,top+1.09,Math.max(z0,z1)+.02,metal);
  for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,z=z0+(z1-z0)*i/n;box('Stĺpik zábradlia',x-.02,top,z-.02,x+.02,top+1.08,z+.02,metal)}};
 rail(c.x0+.1,c.z0+.1,c.x0+.1,L.z1-.1);rail(c.x0+.1,L.z1-.1,L.x1,L.z1-.1);rail(c.x0+.1,c.z0+.1,cellars.x0,c.z0+.1);
 box('Živý plot pri hrane',c.x0+.35,2.55,c.z0+1,c.x0+.95,3.35,L.z1-.6,hedge);
 g.add(leafSkin([{x0:c.x0+.35,y0:2.56,z0:c.z0+1,x1:c.x0+.95,y1:3.36,z1:L.z1-.6}],'Listy živého plotu pri kobkách'));
 // Paved approach in front of the entrance, flush with the cellar courtyard.
 box('Dlažba pred kobkami',c.x0,0,c.approachFront,cellars.x0,F,c.z0,paving);
 g.userData={units:westCellarUnits,area:westCellarUnits.reduce((a,u)=>a+u.area,0)};
 return g;
}
