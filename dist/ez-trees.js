import * as T from 'three';
import {Tree} from './assets/ez-tree.es.js';
import {surfaceTime} from './surface-materials.js';

// Natural trees for the forest and the site planting: a handful of procedurally
// grown species (ez-tree, MIT, D. Greenheck) with real bark and leaf textures,
// drawn as instances. Geometry is normalised to 1 m height and scaled per tree.
const SPECIES=[
 {preset:'Oak Medium',seed:35729},{preset:'Oak Medium',seed:9917},{preset:'Oak Large',seed:4410},
 {preset:'Ash Medium',seed:1203},{preset:'Ash Large',seed:7781},{preset:'Oak Small',seed:2309}
];
let library=null;
function leafMaterial(source){
 const m=new T.MeshStandardMaterial({map:source.map,alphaTest:.5,side:T.DoubleSide,roughness:.72,color:source.color});
 m.name='Listy stromov';
 m.onBeforeCompile=shader=>{
  shader.uniforms.surfaceTime=surfaceTime;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nuniform float surfaceTime;').replace('#include <begin_vertex>',`#include <begin_vertex>
   #ifdef USE_INSTANCING
   float sway=sin(surfaceTime*1.1+instanceMatrix[3].x*.21+instanceMatrix[3].z*.17+position.y*3.0);
   transformed.x+=sway*.012*position.y;transformed.z+=cos(surfaceTime*.9+instanceMatrix[3].z*.19)*.008*position.y;
   #endif`);
  // Leaf alpha shrinks in the smaller mip levels, so distant crowns would thin
  // out to bare twigs; the alpha is boosted with the estimated mip level.
  shader.fragmentShader=shader.fragmentShader.replace('#include <alphatest_fragment>',`#ifdef USE_MAP
   float mipLevel=clamp(log2(max(max(length(dFdx(vMapUv)),length(dFdy(vMapUv)))*1024.0,1.0)),0.0,6.0);
   diffuseColor.a*=1.0+.45*mipLevel;
   #endif
   if(diffuseColor.a<alphaTest)discard;`);
  // Light passing through thin leaves keeps the crowns from going black on the shaded side.
  shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(.55,.75,.3)*(gl_FrontFacing?.03:.11);');
 };
 m.customProgramCacheKey=()=>'rokyta-ez-leaf-2';
 return m;
}
function barkMaterial(source){
 const m=new T.MeshStandardMaterial({map:source.map,normalMap:source.normalMap,roughnessMap:source.roughnessMap,aoMap:source.aoMap,color:source.color,roughness:1});
 m.name='Kôra stromov';return m;
}
export function treeLibrary(){
 if(library)return library;
 library=SPECIES.map(spec=>{
  const tree=new Tree();tree.loadPreset(spec.preset);tree.options.seed=spec.seed;
  // Fewer, slightly larger leaves keep hundreds of trees fast in the browser.
  tree.options.leaves.count=Math.max(6,Math.round(tree.options.leaves.count*.75));tree.options.leaves.size*=1.12;
  tree.generate();
  const branches=tree.branchesMesh.geometry,leaves=tree.leavesMesh.geometry;
  branches.computeBoundingBox();leaves.computeBoundingBox();
  const box=branches.boundingBox.clone().union(leaves.boundingBox),height=box.max.y-box.min.y,s=1/height;
  for(const g of [branches,leaves]){g.translate(0,-box.min.y,0);g.scale(s,s,s);if(!g.attributes.uv2&&g.attributes.uv)g.setAttribute('uv1',g.attributes.uv);g.computeBoundingSphere()}
  return {name:spec.preset,branches,leaves,bark:barkMaterial(tree.branchesMesh.material),leaf:leafMaterial(tree.leavesMesh.material),crown:(box.max.x-box.min.x)*s};
 });
 return library;
}
// items: [{x,y,z,height,rotation,variant?,tint?}]
export function instancedTrees(items,name='Stromy'){
 const lib=treeLibrary(),group=new T.Group();group.name=name;
 const byVariant=lib.map(()=>[]);
 items.forEach((t,i)=>byVariant[(t.variant??i)%lib.length].push(t));
 const m=new T.Object3D(),c=new T.Color();
 byVariant.forEach((list,v)=>{
  if(!list.length)return;const sp=lib[v];
  const trunks=new T.InstancedMesh(sp.branches,sp.bark,list.length),crowns=new T.InstancedMesh(sp.leaves,sp.leaf,list.length);
  trunks.name=`${name} · kmene (${sp.name})`;crowns.name=`${name} · koruny (${sp.name})`;
  list.forEach((t,i)=>{const h=t.height,w=h*(t.spread??1);m.position.set(t.x,t.y??0,t.z);m.rotation.set(0,t.rotation??0,0);m.scale.set(w,h,w);m.updateMatrix();trunks.setMatrixAt(i,m.matrix);crowns.setMatrixAt(i,m.matrix);
   const k=t.tint??.5;c.setRGB(.98+k*.22,1.04+k*.12,.86+k*.16);crowns.setColorAt(i,c)});
  for(const o of [trunks,crowns]){o.castShadow=true;o.receiveShadow=true;o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();group.add(o)}
  crowns.instanceColor.needsUpdate=true;
 });
 group.userData.count=items.length;
 return group;
}
// Leafy skin for clipped hedges: small leaf cards scattered over the faces of
// the hedge volumes, using the oak leaf texture, so hedges stop reading as boxes.
export function leafSkin(boxes,name='Listy živého plotu'){
 const lib=treeLibrary(),geo=new T.PlaneGeometry(1,1);geo.translate(0,.5,0);
 let seed=77;const rnd=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296};
 const mats=[],m=new T.Object3D(),density=105;
 for(const b of boxes){
  const sx=b.x1-b.x0,sy=b.y1-b.y0,sz=b.z1-b.z0;
  const faces=[[sx*sz,'top'],[sx*sy,'z0'],[sx*sy,'z1'],[sz*sy,'x0'],[sz*sy,'x1']];
  for(const [area,face] of faces){const n=Math.round(area*density);for(let i=0;i<n;i++){
   const u=rnd(),v=rnd(),j=(rnd()-.5)*.06;let x,y,z,ry=rnd()*6.283,rx=(rnd()-.5)*1.4;
   if(face==='top'){x=b.x0+u*sx;z=b.z0+v*sz;y=b.y1-.04+j;rx=-1.2+(rnd()-.5)*.8}
   else if(face==='z0'||face==='z1'){x=b.x0+u*sx;y=b.y0+v*sy;z=(face==='z0'?b.z0:b.z1)+j;ry=(face==='z0'?Math.PI:0)+(rnd()-.5)*1.2}
   else{z=b.z0+u*sz;y=b.y0+v*sy;x=(face==='x0'?b.x0:b.x1)+j;ry=(face==='x0'?-Math.PI/2:Math.PI/2)+(rnd()-.5)*1.2}
   const s=.16+rnd()*.1;m.position.set(x,y,z);m.rotation.set(rx,ry,(rnd()-.5)*2,'YXZ');m.scale.set(s,s,s);m.updateMatrix();mats.push(m.matrix.clone());
  }}
 }
 const mesh=new T.InstancedMesh(geo,lib[0].leaf,mats.length),c=new T.Color();
 mats.forEach((mx,i)=>{mesh.setMatrixAt(i,mx);const k=rnd();c.setRGB(.82+k*.25,.95+k*.15,.72+k*.18);mesh.setColorAt(i,c)});
 mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();
 return mesh;
}
