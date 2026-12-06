import * as T from 'three';
import {glassMaterial} from './surface-materials.js';
import {exteriorHeight} from './project-geometry.js';

// Záujmové aktivity seniorov mimo hlavnej budovy (Dom seniorov): skleník, vyvýšené záhony,
// chodník na prechádzky s lavičkami a altánok. Stojí na vyrovnanom trávniku západne od záhradného bloku.
export function buildSeniorGarden(opts={}){
 const withGreenhouse=opts.greenhouse!==false;
 const root=new T.Group();root.name='Záujmové aktivity – skleník a záhony';
 const y0=exteriorHeight(-23,10);
 const wood=new T.MeshStandardMaterial({color:0x9a7a52,roughness:.85}),soil=new T.MeshStandardMaterial({color:0x4a3626,roughness:1});
 const frame=new T.MeshStandardMaterial({color:0xe9eeee,metalness:.5,roughness:.4}),gravel=new T.MeshStandardMaterial({color:0xc8c0ae,roughness:1});
 const plant=new T.MeshStandardMaterial({color:0x5c8f3d,roughness:.9}),plant2=new T.MeshStandardMaterial({color:0x7aa346,roughness:.9});
 const box=(x,y,z,w,h,d,m)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y0+y,z);o.castShadow=true;o.receiveShadow=true;root.add(o);return o};
 if(withGreenhouse){
 // skleník 7 × 4 m, sedlová strecha, v strede pracovný stôl a debny
 const gx=-23,gz=5.4,gw=7,gd=4,gh=2.2;
 box(gx,.1,gz,gw+.2,.2,gd+.2,new T.MeshStandardMaterial({color:0xb9b5aa,roughness:1}));
 const glass=glassMaterial();
 const walls=[[gx,gh/2+.2,gz-gd/2,gw,gh,.05],[gx,gh/2+.2,gz+gd/2,gw,gh,.05],[gx-gw/2,gh/2+.2,gz,.05,gh,gd],[gx+gw/2,gh/2+.2,gz,.05,gh,gd]];
 for(const w of walls)box(...w,glass);
 for(let i=0;i<=7;i++){box(gx-gw/2+i,gh/2+.2,gz-gd/2,.07,gh,.07,frame);box(gx-gw/2+i,gh/2+.2,gz+gd/2,.07,gh,.07,frame)}
 for(const s of [-1,1]){const r=new T.Mesh(new T.BoxGeometry(gw+.2,.04,Math.hypot(gd/2,1)+.1),glass);r.position.set(gx,y0+gh+.2+.5,gz+s*gd/4);r.rotation.x=s*-Math.atan2(1,gd/2);r.castShadow=true;root.add(r)}
 const ridge=box(gx,gh+1.2,gz,gw+.2,.08,.08,frame);
 box(gx,.9,gz,5.4,.06,.9,wood);box(gx,.45,gz,5.2,.06,.1,wood);
 for(let i=0;i<6;i++){box(gx-2.4+i*.96,1.05,gz-.1,.5,.18,.4,wood);box(gx-2.4+i*.96,1.16,gz-.1,.4,.1,.3,i%2?plant:plant2)}
 for(const s of [-1,1])for(let i=0;i<5;i++){box(gx-2.6+i*1.3,.55,gz+s*1.55,1.0,.7,.45,wood);box(gx-2.6+i*1.3,.95,gz+s*1.55,.9,.2,.38,i%2?plant:plant2)}
 box(gx,1.0,gz+gd/2,1.0,2.0,.04,glass);
 }
 // vyvýšené záhony 2,4 × 1,0 × 0,8 m, prístupné z vozíka (ulička 1,4 m)
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){
  const x=-28.6+c*3.1,z=9.5+r*2.6;
  box(x,.4,z,2.4,.8,1.0,wood);box(x,.82,z,2.28,.1,.88,soil);
  for(let k=0;k<6;k++)box(x-1.0+k*.4,1.0,z+((k+r)%2?.15:-.15),.3,.22,.3,(k+c)%2?plant:plant2);
 }
 // chodník na prechádzky okolo trávnika, lavičky
 const ring=(rx,rz,cx,cz,w,y)=>{const g=new T.RingGeometry(0.5,1,48);const m=new T.Mesh(g,gravel);m.rotation.x=-Math.PI/2;m.scale.set(rx,rz,1);m.position.set(cx,y0+.03,cz);m.receiveShadow=true;root.add(m);return m};
 const loop=new T.Mesh(new T.RingGeometry(1,1.06,64),gravel);loop.visible=false;
 const pathPts=[];for(let i=0;i<48;i++){const a=i/48*Math.PI*2;pathPts.push([-22.5+7.6*Math.cos(a),11.5+9.4*Math.sin(a)])}
 for(let i=0;i<48;i++){const [x,z]=pathPts[i],[x2,z2]=pathPts[(i+1)%48],len=Math.hypot(x2-x,z2-z);const s=box((x+x2)/2,.03,(z+z2)/2,len+.1,.04,1.6,gravel);s.rotation.y=-Math.atan2(z2-z,x2-x)}
 for(const [x,z,a] of [[-30.4,2,0],[-30.4,15,0],[-14.9,2,Math.PI],[-14.9,15,Math.PI],[-22.5,20.3,Math.PI/2]]){const b=box(x,.45,z,1.6,.08,.5,wood);b.rotation.y=a;const k=box(x+(a===Math.PI?.2:-.2),.8,z,1.6,.5,.06,wood);k.rotation.y=a;for(const dx of [-.6,.6]){const l=box(x+dx*Math.cos(a),.22,z-dx*Math.sin(a),.08,.44,.4,wood);l.rotation.y=a}}
 // altánok 4 × 4 m na posedenie
 const ax=-22.5,az=-0.6;
 for(const [dx,dz] of [[-2,-2],[2,-2],[-2,2],[2,2]])box(ax+dx,1.3,az+dz,.14,2.6,.14,wood);
 box(ax,2.65,az,4.6,.12,4.6,wood);box(ax,2.9,az,3.6,.3,3.6,wood);box(ax,.15,az,4.2,.3,4.2,new T.MeshStandardMaterial({color:0xb9b5aa,roughness:1}));
 box(ax,.65,az,1.6,.08,1.0,wood);for(const [dx,dz] of [[-1.3,0],[1.3,0]])box(ax+dx,.45,az+dz,.4,.08,1.6,wood);
 return root;
}
