import * as T from 'three';
import {surfaceTime} from './surface-materials.js';

// Grass blades near the viewer: every visible lawn surface gets a stack of thin
// "shells" just above it. Each shell keeps only the cross-sections of individual
// blades, so together they read as a mown lawn of real blades at eye level.
// Beyond ~30 m and in high aerial views the shells are discarded or hidden.
const SHELLS=12,HEIGHT=.065;
let shellMaterial=null;const shellMeshes=[];
function material(source){
 if(shellMaterial)return shellMaterial;
 const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0});m.name='Steblá trávy';
 m.onBeforeCompile=shader=>{
  shader.uniforms.surfaceTime=surfaceTime;
  shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
   uniform float surfaceTime;varying vec3 vShellWorld;varying float vShellT;varying float vShellUp;`).replace('#include <begin_vertex>',`#include <begin_vertex>
   vShellT=(float(gl_InstanceID)+1.0)/${SHELLS.toFixed(1)};
   vec3 worldNormal=normalize(mat3(modelMatrix)*normal);vShellUp=worldNormal.y;
   transformed+=normal*vShellT*${HEIGHT.toFixed(3)}*step(.6,worldNormal.y);
   vec3 wp=(modelMatrix*vec4(transformed,1.0)).xyz;
   float bend=vShellT*vShellT*.012;transformed.x+=sin(surfaceTime*1.7+wp.x*.9+wp.z*.6)*bend;transformed.z+=cos(surfaceTime*1.3+wp.z*.8)*bend*.7;
   vShellWorld=(modelMatrix*vec4(transformed,1.0)).xyz;`).replace('#include <project_vertex>',`vec4 mvPosition=vec4(transformed,1.0);mvPosition=modelViewMatrix*mvPosition;gl_Position=projectionMatrix*mvPosition;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vShellWorld;varying float vShellT;varying float vShellUp;
   float sHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float sNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(sHash(i),sHash(i+vec2(1,0)),f.x),mix(sHash(i+vec2(0,1)),sHash(i+vec2(1,1)),f.x),f.y);}`).replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>
   float viewDist=distance(cameraPosition.xz,vShellWorld.xz);
   if(viewDist>14.0||vShellUp<.6)discard;
   vec2 cellPos=mat2(.83,-.56,.56,.83)*vShellWorld.xz*64.0;vec2 cell=floor(cellPos);vec2 local=fract(cellPos)-.5;
   float r1=sHash(cell),r2=sHash(cell+17.3);
   if(r2<smoothstep(3.5,14.0,viewDist))discard;
   float bladeHeight=.35+.65*r1;if(vShellT>bladeHeight)discard;
   vec2 offset=(vec2(sHash(cell+5.1),sHash(cell+9.7))-.5)*.62;
   if(length(local-offset)>.34*(1.0-vShellT/bladeHeight)+.05)discard;`).replace('#include <color_fragment>',`#include <color_fragment>
   vec2 gw=vShellWorld.xz;float broad=sNoise(gw*.045)*.6+sNoise(gw*.13)*.3+sNoise(gw*.5)*.1;
   vec3 base=vec3(.05,.09,.025),tip=mix(vec3(.21,.33,.08),vec3(.34,.36,.13),smoothstep(.35,.78,broad));
   diffuseColor.rgb=mix(base,tip,pow(vShellT,.7))*(.8+.4*r1);`);
 };
 m.customProgramCacheKey=()=>'rokyta-grass-shells-3';
 return shellMaterial=m;
}
function visibleInScene(o){for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
export function addGrassShells(scene){
 const lawns=[];
 scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!Array.isArray(o.material)&&o.material?.name==='grass'&&visibleInScene(o)&&o.geometry?.attributes?.normal)lawns.push(o)});
 for(const lawn of lawns){
  const shells=new T.InstancedMesh(lawn.geometry,material(lawn.material),SHELLS);
  shells.name='Steblá trávy nad trávnikom';shells.castShadow=false;shells.receiveShadow=true;shells.frustumCulled=lawn.frustumCulled;
  lawn.add(shells);shellMeshes.push(shells);
 }
 return shellMeshes.length;
}
// Hide the shells in high aerial views, where single blades are invisible anyway.
export function updateGrassShells(camera){
 const on=camera.position.y<32;for(const s of shellMeshes)if(s.visible!==on)s.visible=on;
}
