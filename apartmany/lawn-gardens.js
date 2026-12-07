import * as T from 'three';
import {instancedTrees} from './ez-trees.js';
import {westLawnHeight} from './caretaker-access-layout.js';

// Využitie trávnikov nad pivničnými kobkami: detské ihrisko a letná terasa pri apartmánoch,
// ovocný sad s lavičkami na východnom trávniku pre všetky varianty.
const Y=2.58;
const M={wood:new T.MeshStandardMaterial({color:0x9a7a52,roughness:.85}),dark:new T.MeshStandardMaterial({color:0x5b4632,roughness:.9}),
 deck:new T.MeshStandardMaterial({color:0xb08a5c,roughness:.9}),steel:new T.MeshStandardMaterial({color:0x555b5e,metalness:.6,roughness:.5}),
 sand:new T.MeshStandardMaterial({color:0xe2d3a8,roughness:1}),soil:new T.MeshStandardMaterial({color:0x4a3626,roughness:1}),
 g1:new T.MeshStandardMaterial({color:0x5c8f3d,roughness:.9}),g2:new T.MeshStandardMaterial({color:0xc44f6a,roughness:.9}),
 red:new T.MeshStandardMaterial({color:0xcc4b3a,roughness:.7}),blue:new T.MeshStandardMaterial({color:0x3f77b4,roughness:.7}),yellow:new T.MeshStandardMaterial({color:0xe3b53b,roughness:.7}),
 stone:new T.MeshStandardMaterial({color:0xb9b5aa,roughness:1}),black:new T.MeshStandardMaterial({color:0x22262a,roughness:.6})};
function maker(root,base=Y){return (x,y,z,w,h,d,m,ry=0)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,base+y,z);o.rotation.y=ry;o.castShadow=true;o.receiveShadow=true;root.add(o);return o}}
const bench=(b,x,z,ry=0)=>{b(x,.45,z,1.6,.08,.5,M.wood,ry);b(x+Math.sin(ry)*.22,.8,z+Math.cos(ry)*.22,1.6,.5,.06,M.wood,ry);for(const dx of [-.6,.6])b(x+dx*Math.cos(ry),.22,z-dx*Math.sin(ry),.08,.44,.4,M.dark,ry)};
// apartmány: ihrisko pre deti a letná terasa s kuchyňou na západnom trávniku
export function buildApartmentGarden(){
 const root=new T.Group();root.name='Ihrisko a letná terasa nad kobkami';const b=maker(root);
 // ihrisko v južnej časti: pieskovisko, hojdačky, šmykľavka
 b(-27.5,.12,17.5,3.6,.24,3.6,M.dark);b(-27.5,.2,17.5,3.3,.1,3.3,M.sand);
 for(const dx of [-1.6,1.6]){b(-22+dx*1.0,1.1,17.5,.12,2.2,.12,M.steel,0);b(-22+dx*1.0,1.1,18.5,.12,2.2,.12,M.steel,0)}
 b(-22,2.2,18,3.4,.1,.1,M.steel);for(const dx of [-.7,.7]){b(-22+dx,.9,18,.04,1.3,.04,M.black);b(-22+dx,.4,18,.5,.05,.25,M.red)}
 b(-17.3,1.0,18,1.4,.1,1.4,M.wood);for(const [dx,dz] of [[-.65,-.65],[.65,-.65],[-.65,.65],[.65,.65]])b(-17.3+dx,.5,18+dz,.1,1.0,.1,M.dark);b(-17.3,2.0,18,1.6,.08,1.6,M.blue);
 const s=b(-17.3,.55,20.1,.9,.06,3.0,M.yellow);s.rotation.x=.36;
 for(const x of [-29.5,-15.5])bench(b,x,14.4);
 // letná terasa: drevená podlaha, pergola, gril a jedálenský stôl
 b(-22,.09,4,9,.18,6,M.deck);
 for(const [dx,dz] of [[-4.2,-2.7],[4.2,-2.7],[-4.2,2.7],[4.2,2.7]])b(-22+dx,1.3,4+dz,.14,2.6,.14,M.wood);
 for(let i=0;i<7;i++)b(-22,2.65,1.5+i*.8,9.2,.1,.18,M.wood);
 b(-22,2.5,1.3,9.2,.14,.14,M.wood);b(-22,2.5,6.7,9.2,.14,.14,M.wood);
 b(-22,.55,4,2.6,.08,1.0,M.wood);for(const dz of [-.8,.8])b(-22,.38,4+dz,2.6,.06,.4,M.wood);
 b(-25.8,.5,1.2,2.4,.9,.6,M.stone);b(-25.8,.98,1.2,2.4,.06,.62,M.black);b(-25.2,1.15,1.2,.7,.3,.5,M.black);
 for(const dx of [-1.6,0,1.6])b(-22+dx,.3,6.2,.6,.12,1.7,M.wood);
 for(let i=0;i<5;i++){b(-30.6,.25,-.5+i*3.6,.8,.5,2.6,M.wood);b(-30.6,.52,-.5+i*3.6,.7,.06,2.5,M.soil);for(let k=0;k<4;k++)b(-30.6,.7,-1.4+i*3.6+k*.6,.3,.3,.3,k%2?M.g1:M.g2)}
 return root;
}
// ovocný sad na východnom trávniku nad druhou radou kobiek
export function buildOrchard(){
 const root=new T.Group();root.name='Ovocný sad nad kobkami';const b=maker(root);
 const trees=[];let s=3;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
 for(let i=0;i<3;i++)for(let j=0;j<4;j++)trees.push({x:19.5+i*5.2,z:6.2+j*3.6,y:westLawnHeight(6.2+j*3.6),height:3.6+r()*1.4,rotation:r()*6.28,tint:r(),spread:.7});
 root.add(instancedTrees(trees,'Ovocné stromy'));
 for(const z of [6.0,12.0])bench(maker(root,westLawnHeight(z)),26.5,z,Math.PI/2);
 maker(root,westLawnHeight(8))(30.5,.09,8,3.2,.18,3.2,M.stone);bench(maker(root,westLawnHeight(9.2)),30.5,9.2,0);
 return root;
}
