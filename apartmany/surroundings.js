import * as T from 'three';
import {instancedTrees} from './ez-trees.js';
import {siteBoundary,inSitePolygon} from './site-layout.js';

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
 // verejná cesta pokračuje za okraj areálu až do krajiny (napojenie na existujúcu komunikáciu)
 const asphalt=new T.MeshStandardMaterial({color:0x4a4d4d,roughness:.92}),edge=new T.MeshStandardMaterial({color:0xcfd2cc,roughness:.9});
 for(const [z0,z1] of [[70,420],[-420,-65]]){
  const len=z1-z0,zc=(z0+z1)/2;
  const r=new T.Mesh(new T.BoxGeometry(5.5,.08,len),asphalt);r.position.set(51.5,-.02,zc);r.receiveShadow=true;root.add(r);
  for(const dx of [-2.55,2.55]){const l=new T.Mesh(new T.BoxGeometry(.12,.09,len),edge);l.position.set(51.5+dx,-.015,zc);root.add(l)}
 }
 // les: súvislý pás na západe a juhu, riedke skupiny stromov na východe
 let seed=9031;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const ring=siteBoundary.flatMap(p=>p.points),trees=[];
 for(let i=0;i<20000&&trees.length<650;i++){
  const x=-300+rnd()*600,z=-300+rnd()*600;
  if(Math.abs(x)<100&&Math.abs(z)<92)continue;           // vnútro už vypĺňa pôvodný les
  if(inSitePolygon(x,z,ring)||Math.abs(x-51.5)<8)continue;
  const west=x<-60,south=z>45,north=z<-95;
  const p=west?.95:south?.8:north?.55:.06+.1*Math.max(0,Math.sin(x*.03)*Math.cos(z*.04));
  if(rnd()>p)continue;
  if(trees.some(t=>Math.hypot(t.x-x,t.z-z)<5))continue;
  trees.push({x,z,y:0,height:10+rnd()*10,rotation:rnd()*6.283,tint:rnd(),spread:.9+rnd()*.3});
 }
 root.add(instancedTrees(trees,'Les v diaľke'));
 return root;
}
