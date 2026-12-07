import {sideApproach,gardenBlend,caretakerGardenHeight,westLawn,westLawnHeight} from './caretaker-access-layout.js';
import * as T from 'three';
import {buildParkedCars} from './parked-cars.js';
import {surface,glassMaterial} from './surface-materials.js';
import {createPlanting} from './planting.js';
import {buildSportsLandscape} from './sports-landscape.js';
import {buildSiteBoundary} from './site-boundary.js';
import {buildParkingAndStorage} from './parking-storage.js';
import {cellars,eastCellars} from './parking-layout.js';
import {buildGardenBank} from './garden-bank.js';
import {gardenBankOutline} from './garden-bank-layout.js';
import {buildPhotovoltaics} from './photovoltaics.js';
import {buildOutdoorWellness} from './outdoor-wellness.js';
import {buildArchitectureFinish} from './architecture-finish.js';
import {wellnessOutline,wellnessBeds} from './wellness-layout.js';
import {courtSite,courtTerrainBounds,courtTerrainHeight} from './court-layout.js';
import {subtractTopSurfaces,rectOutline,gradedSolid} from './surface-geometry.js';
import {VARIANT,garage,ramp,levels,slabThickness,footprints,gardenStairs,gardenPaths,gardenPavedAreas,gardenInfill,gardenInfillHeight,gardenCornerJoin,gardenCornerJoinHeight,access,rampHeight,accessHeight,upperFloor as upper} from './project-geometry.js';
// Visual reconstruction of the 1 August 2018 references, fitted to the PDF footprint.
// Facade opening rhythm and terrain are estimates, not measured survey geometry.
export function buildExterior(){
 const root=new T.Group();root.name='Exterior details and project terrain';const roofs=[],roofSurfaces=[];
 const material=(color,roughness=.85)=>new T.MeshStandardMaterial({color,roughness});
 const white=surface('plaster'),stone=surface('stone'),roof=surface('roof'),paving=surface('paving'),frame=material(0x31383b,.3),lawn=surface('grass'),earth=surface('concrete'),wood=surface('wood'),railglass=glassMaterial(true);frame.metalness=.7;
 const box=(g,x,y,z,w,h,d,m=white)=>{if(w<=0||h<=0||d<=0)throw Error('Nonpositive exterior dimensions');const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=!m.transparent;o.receiveShadow=true;g.add(o);return o};
 // Each elevation is assembled around actual openings, so glazing is not pasted on a solid wall.
 function facade(){} // The real PDF walls/windows are rendered by the shared floor groups.
 function rail(axis,fixed,a,b,y){const g=new T.Group();root.add(g);if(axis==='z'){g.rotation.y=-Math.PI/2;g.position.x=fixed}else g.position.z=fixed;box(g,(a+b)/2,y+.57,0,b-a,.8,.025,railglass);box(g,(a+b)/2,y+1.02,0,b-a,.035,.045,frame);const count=Math.ceil((b-a)/1.5);for(let i=0;i<=count;i++)box(g,a+(b-a)*i/count,y+.51,0,.035,1.02,.035,frame)}
 const coping=material(0xb6b8b3,.34);coping.metalness=.58;
 function cap(id,x0,x1,z0,z1,y){const start=root.children.length,bottom=y-slabThickness,top=y+.09;
  // The roof starts where the walls end. The old 0.42 m cap extended 10 cm
  // into the facade, leaving white plaster and dark fascia in the same plane.
  const slab=box(root,(x0+x1)/2,(bottom+top)/2,(z0+z1)/2,x1-x0,top-bottom,z1-z0,roof);slab.name='Strešná doska · '+id;slab.userData.roofCap={id,bottom,top};
  subtractTopSurfaces(slab,roofSurfaces.filter(r=>Math.abs(r.top-top)<.001).map(rectOutline),true);for(const z of [z0,z1]){box(root,(x0+x1)/2,y+.2,z,x1-x0,.4,.18);box(root,(x0+x1)/2,y+.408,z,x1-x0+.08,.024,.23,coping)}for(const x of [x0,x1]){box(root,x,y+.2,(z0+z1)/2,.18,.4,z1-z0);box(root,x,y+.408,(z0+z1)/2,.23,.024,z1-z0+.08,coping)}roofs.push(...root.children.slice(start));roofSurfaces.push({id,x0,x1,z0,z1,top})}
 function balcony(axis,fixed,a,b,y,depth=1.7,sign=1){const center=fixed+sign*depth/2;if(axis==='x'){box(root,(a+b)/2,y-.1,center,b-a,.2,depth);box(root,(a+b)/2,y+.13,fixed+sign*depth,b-a,.42,.16);rail('x',fixed+sign*depth,a,b,y+.26);rail('z',a,Math.min(fixed,fixed+sign*depth),Math.max(fixed,fixed+sign*depth),y+.26);rail('z',b,Math.min(fixed,fixed+sign*depth),Math.max(fixed,fixed+sign*depth),y+.26)}else{box(root,center,y-.1,(a+b)/2,depth,.2,b-a);box(root,fixed+sign*depth,y+.13,(a+b)/2,.16,.42,b-a);rail('z',fixed+sign*depth,a,b,y+.26);rail('x',a,Math.min(fixed,fixed+sign*depth),Math.max(fixed,fixed+sign*depth),y+.26);rail('x',b,Math.min(fixed,fixed+sign*depth),Math.max(fixed,fixed+sign*depth),y+.26)}}
 // Long southern elevation, continuous balconies and recessed third storey.
 const bays=[-25.5,-20.7,-15.9,-11.1,-6.3,-1.5,3.3,8.1,12.9,17.7,22.5,26.4];
 for(let f=0;f<3;f++){
  const y=levels[f],x0=f===2?upper.x0:-28.85,x1=f===2?upper.x1:28.85,front=f===2?upper.z0:-22.98,back=-10.08;
  const centers=bays.filter(c=>c>x0+1.6&&c<x1-1.6);
  facade('x',front,x0,x1,y,2.78,centers.map(c=>[c,3.15,.08,2.23]),f===2?stone:white);
  // Dark piers and white horizontal fascias visible in the supplied front views.
  
  for(const [a,b] of [[x0,-4.78],[5.02,x1]]){const rear=centers.filter(c=>c>a+1.5&&c<b-1.5);facade('x',back,a,b,y,2.78,rear.map((c,i)=>[c,i%2?1.6:2.1,f===2?1.3:.15,f===2?.65:2.1]));if(f===1&&VARIANT)rear.filter((c,i)=>i%2===0).forEach(c=>balcony('x',back,c-1.6,c+1.6,y,1.05))}
  for(const x of [x0,x1])facade('z',x,front,back,y,2.78,[[(front+back)/2,1.3,.9,1.15]]);
  
  if(f<2)balcony('x',front,x0,x1,y,1.8,-1);
 }
 cap('long-wing',upper.x0,upper.x1,upper.z0,upper.z1??-10.08,levels[3]);
 // Apartmány: pás 2 m medzi 3. NP a zadnou hranou 2. NP bol bez strechy – uzavrieť strešnou doskou 2. NP.
 // A single U-shaped top deck joins both end terraces to the front balcony.
 // Rail only exposed edges; the two 3.05 m connections and facade doors stay clear.
 let deckOutline,deckRails=[];if(!VARIANT){
 // Apartmány: terasy 3. NP po 1,8 m (juh, východ, západ) a severná pavlač pred vstupmi do bytov.
 deckOutline=[[-28.85,-22.98],[28.85,-22.98],[28.85,-10.08],[4.91,-10.08],[4.91,-10.65],[-4.81,-10.65],[-4.81,-10.08],[-28.85,-10.08]];
 const sh=new T.Shape();deckOutline.forEach(([x,z],i)=>i?sh.lineTo(x,-z):sh.moveTo(x,-z));sh.closePath();
 const hole=new T.Path();[[upper.x0,upper.z0],[upper.x1,upper.z0],[upper.x1,upper.z1],[upper.x0,upper.z1]].forEach(([x,z],i)=>i?hole.lineTo(x,-z):hole.moveTo(x,-z));hole.closePath();sh.holes.push(hole);
 const geo=new T.ExtrudeGeometry(sh,{depth:.24,bevelEnabled:false});geo.rotateX(-Math.PI/2);const dk=new T.Mesh(geo,paving);dk.position.y=levels[2]-.24;dk.castShadow=true;dk.receiveShadow=true;dk.name='Terasy 3. NP a severná pavlač';root.add(dk);
 for(const [axis,fixed,a,b] of [['x',-22.98,-28.85,28.85],['z',-28.85,-22.98,-10.08],['z',28.85,-22.98,-10.08],['x',-10.08,-28.85,-4.81],['x',-10.08,4.91,28.85]]){rail(axis,fixed,a,b,levels[2]);if(axis==='x')box(root,(a+b)/2,levels[2]-.12,fixed,b-a,.24,.08,white);else box(root,fixed,levels[2]-.12,(a+b)/2,.08,.24,b-a,white)}
 const frosted=glassMaterial(true);frosted.name='Matné sklo deliacich stien terás';
 for(const x of [-17.87,-8.94,0,8.94,17.87]){box(root,x,levels[2]+.9,(-22.98+upper.z0)/2,.05,1.8,upper.z0+22.98,frosted);box(root,x,levels[2]+1.82,(-22.98+upper.z0)/2,.07,.04,upper.z0+22.98,frame)}
 for(const s of [-1,1]){const xa=s<0?-28.85:upper.x1,xb=s<0?upper.x0:28.85;box(root,(xa+xb)/2,levels[2]+.9,upper.z1,xb-xa,1.8,.05,frosted)}
 // 2. NP: pavlač pred bytmi 2.05–2.07 na západnej časti
 rail('x',-10.08,4.91,28.85,levels[1]);rail('z',28.85,-12.49,-10.08,levels[1]);
}else{
 deckOutline=[[-28.85,-23.92],[28.85,-23.92],[28.85,-10.08],[upper.x1,-10.08],[upper.x1,upper.z0],[upper.x0,upper.z0],[upper.x0,-10.08],[-28.85,-10.08]];
 const deckShape=new T.Shape();deckOutline.forEach(([x,z],i)=>i?deckShape.lineTo(x,-z):deckShape.moveTo(x,-z));deckShape.closePath();
 const deckGeo=new T.ExtrudeGeometry(deckShape,{depth:.24,bevelEnabled:false});deckGeo.rotateX(-Math.PI/2);const deck=new T.Mesh(deckGeo,paving);deck.position.y=levels[2]-.24;deck.castShadow=true;deck.receiveShadow=true;deck.name='Continuous balcony and end terraces';root.add(deck);
 deckRails=[['x',-23.92,-28.85,28.85],['z',-28.85,-23.92,-10.08],['z',28.85,-23.92,-10.08],['x',-10.08,-28.85,upper.x0],['x',-10.08,upper.x1,28.85],['z',upper.x0,-12.08,-10.08],['z',upper.x1,-12.08,-10.08]];
 // With the 3.NP built out to the ends, the end rails stop at the balcony strip.
 const fullLength=upper.x0<=-28.8&&upper.x1>=28.8,railList=deckRails.filter(r=>!(r[0]==='z'&&r[2]===-12.08)).map(r=>fullLength&&r[0]==='z'&&Math.abs(Math.abs(r[1])-28.85)<.01?['z',r[1],-23.92,upper.z0]:r).filter(r=>Math.abs(r[3]-r[2])>.05);
 for(const [axis,fixed,a,b] of railList){rail(axis,fixed,a,b,levels[2]);if(axis==='x')box(root,(a+b)/2,levels[2]-.12,fixed,b-a,.24,.08,white);else box(root,fixed,levels[2]-.12,(a+b)/2,.08,.24,b-a,white)}
 }
 // Connecting stair wing; fourth floor retained from the proposed drawings.
 for(let f=0;f<3;f++){const y=levels[f];for(const x of [-4.78,5.02])facade('z',x,-10.8,-1.4,y,2.78,[[-8,1.4,1.1,1.1],[-4.5,1.65,.12,2.2]]);}cap('connector',-4.81,4.91,-10.65,-1.35,levels[3]);
 for(const x of [-4.78,4.86])facade('z',x,-9.32,-1,levels[3],2.4,[],stone);for(const z of [-9.32,-1])facade('x',z,-4.78,4.86,levels[3],2.4,z===-9.32?[[.8,1,0,2.1]]:[],stone);cap('technical-floor',-4.82,4.89,-9.35,-.96,levels[3]+2.78);
 // Short garden wing: raised garden level, white lower facade, dark upper cladding.

 for(let f=1;f<3;f++){const y=levels[f],m=f===2?stone:white;
  facade('x',15.85,-8.1,10.3,y,2.78,[[-6,1.3,.2,2.1],[-2.7,1.6,.2,2.1],[1,1.2,.2,2.1],[4.7,1.6,.2,2.1],[8.3,1.1,.2,2.1]],m);
  facade('x',-1.4,-8.1,10.3,y,2.78,[[-6.3,1.3,.2,2.1],[7.9,1.5,.2,2.1]],m);
  for(const x of [-7.94,10.89]){facade('z',x,-1.4,15.85,y,2.78,[[.8,1.5,.1,2.25],[4.5,2.4,.1,2.25],[8.6,2.6,.1,2.25],[12.8,2.4,.1,2.25]],m);if(x<0){balcony('z',x,-1.42,16.01,y,1.4,-1);for(const z of [-1.4,3.1,7.7,12.3,15.85])box(root,x-1.27,y+(levels[f+1]-y)/2,z,.26,levels[f+1]-y,.28,white)}else for(const z of [4.5,10.9])balcony('z',x,z-1.5,z+1.5,y,1.1)}
  
 }cap('garden-wing',-7.94,10.89,-1.42,16.01,levels[3]);
 // Attached caretaker dwelling keeps the coordinated roof and main-wing junction.
 const gz=(garage.doorZ0+garage.doorZ1)/2;
 cap('garage',garage.x0,garage.x1,garage.z0,garage.z1,levels[2]);
 // Nadstavba N.01: second storey over the former garage, aligned with the raised wing (floor levels[2], roof levels[3]).
 {const y=levels[2],h=levels[3]-levels[2],gx0=garage.x0,gx1=garage.x1,gz0=garage.z0,gz1=garage.z1;
  facade('x',gz1,gx0,gx1,y,h,[[-11.7,2.0,.2,2.1],[-8.4,2.6,.2,2.1],[-4.6,1.6,.2,2.1]],white);
  facade('x',gz0,gx0,gx1,y,h,[],white);
  facade('z',gx0,gz0,gz1,y,h,[[18.1,1.6,.2,2.1],[21.6,2.2,.2,2.1]],white);
  facade('z',gx1,gz0,gz1,y,h,[[17.8,1.3,.2,2.1],[21.0,2.8,.2,2.1]],stone);
  cap('garage-nadstavba',gx0-.1,gx1+.1,gz0-.1,gz1+.1,levels[3]);
  }
 const rampMesh=gradedSolid(ramp,(x,z)=>rampHeight(x),paving,'Priamy príjazd k domu správcu');root.add(rampMesh);
 const drive=gradedSolid(access,accessHeight,paving,'Plynulé napojenie príjazdu na cestu');root.add(drive);
 // Lower drive, two planted terraces, storage rooms beneath the old grass roof.
 const groundShape=new T.Shape();groundShape.moveTo(-700,700);groundShape.lineTo(700,700);groundShape.lineTo(700,-700);groundShape.lineTo(-700,-700);groundShape.closePath();
 // The graded hill replaces this part of the ground, including its outer edge.
 // Keeping the original plane below it produced coplanar grass triangles.
 for(const points of [rectOutline(courtTerrainBounds),wellnessOutline,...wellnessBeds.map(rectOutline)]){const hole=new T.Path();points.forEach(([x,z],i)=>i?hole.lineTo(x,-z):hole.moveTo(x,-z));hole.closePath();groundShape.holes.push(hole)}
 const groundGeo=new T.ShapeGeometry(groundShape);groundGeo.rotateX(-Math.PI/2);groundGeo.userData.uvProjection='xz';const groundMesh=new T.Mesh(groundGeo,lawn);groundMesh.position.y=-.06;groundMesh.receiveShadow=true;groundMesh.name='Ground outside the graded hill';root.add(groundMesh);
 subtractTopSurfaces(groundMesh,[gardenBankOutline]);
 const lowerPath=box(root,0,-.01,-7.8,74,.14,4.3,paving);lowerPath.name='Lower garden walkway';
 subtractTopSurfaces(lowerPath,[rectOutline({x0:-46.5,x1:-10.5,z0:-8.8,z1:-.8})]);
 for(const side of [-1,1]){
  const x=side<0?-23:25,soilFront=side<0?cellars.back:eastCellars.back;
  // Excavate only the new cellar footprint; the garden continues behind and
  // above the rooms, without a solid soil block sealing their doorways.
  if(side<0){
   box(root,x,1.24,(soilFront+23.5)/2,19,2.48,23.5-soilFront,earth);
   const grass=box(root,x,2.51,10.5,19,.08,26,lawn);grass.name='Západná záhrada mimo chodníkov';
   subtractTopSurfaces(grass,gardenPavedAreas.map(rectOutline));
   box(root,x,2.51,22.4,19,.13,4,paving);
  }else{
   // Západný trávnik zrovnaný na úroveň dvora (bez navýšenia), kobky 15–24 stoja ako samostatný objekt so strechou s FV.
   root.add(gradedSolid({x0:westLawn.x0,x1:westLawn.x1,z0:westLawn.z0,z1:sideApproach.z0},(x,z)=>westLawnHeight(z),lawn,'Západný trávnik zrovnaný na úroveň dvora'));
   root.add(gradedSolid(sideApproach,()=>sideApproach.level,paving,'Bočný chodník v jednej línii s príjazdom'));
   rail('z',15.42,-2.8,13.575,2.575);
  }
  if(side<0)box(root,x,2.525,12.8,19,.1,1.5,paving);
 }
 box(root,-23,cellars.floor-.06,(cellars.approachFront+cellars.back)/2,25,.12,cellars.back-cellars.approachFront,paving).name='Cellar courtyard';const cellarRoof=box(root,-23,2.35,(cellars.front+cellars.back)/2,25,.22,cellars.back-cellars.front+.1,white);box(root,-23,2.49,(cellars.front+cellars.back)/2,25,.08,cellars.back-cellars.front+.1,lawn);const cellarBack=box(root,-23,1.1,cellars.back,25,2.3,.22,white);for(let x=-35.5;x<=-10.5;x+=3.125)box(root,x,1.1,cellars.front,.25,2.3,.25,white);
 const ec=eastCellars,ecX=(ec.x0+ec.x1)/2,ecZ=(ec.front+ec.back)/2;
 box(root,ecX,ec.floor-.06,(ec.approachFront+ec.back)/2,ec.x1-ec.x0,.12,ec.back-ec.approachFront,paving).name='Chodník a podlaha nových kobiek';
 const eastCellarRoof=box(root,ecX,(ec.ceiling+2.48)/2,ecZ,ec.x1-ec.x0,2.48-ec.ceiling,ec.back-ec.front,white);eastCellarRoof.name='Strop pod druhou záhradou';
 {eastCellarRoof.name='Strecha kobiek 15–24 (fotovoltika)';box(root,ecX,2.5,ecZ,ec.x1-ec.x0+.2,.05,ec.back-ec.front+.2,roof);roofSurfaces.push({id:'kobky-15-24',x0:ec.x0,x1:ec.x1,z0:ec.front,z1:ec.back,top:2.525})}
 const eastCellarBack=box(root,ecX,(ec.floor+ec.ceiling)/2,ec.back,ec.x1-ec.x0,ec.ceiling-ec.floor,.22,white);eastCellarBack.name='Zadná stena nových kobiek';
 root.add(buildParkedCars());
 const parkingStorage=buildParkingAndStorage();parkingStorage.userData.occluders.push(cellarRoof,cellarBack,eastCellarRoof,eastCellarBack);root.add(parkingStorage);
 // Garden paths, retaining edges, stair links and planted borders.
 // One watertight stepped solid per flight, exactly meeting the landing.
 for(const f of gardenStairs.flights){
  const {z0,z1,bottom,top,count}=gardenStairs,width=f.x1-f.x0,run=(z1-z0)/count,rise=(top-bottom)/count;
  const profile=new T.Shape();profile.moveTo(z0,0);profile.lineTo(z0,bottom+rise);
  for(let i=0;i<count;i++){profile.lineTo(z0+(i+1)*run,bottom+(i+1)*rise);if(i<count-1)profile.lineTo(z0+(i+1)*run,bottom+(i+2)*rise)}
  profile.lineTo(z1,0);profile.closePath();const geo=new T.ExtrudeGeometry(profile,{depth:width,bevelEnabled:false,curveSegments:1});geo.rotateY(-Math.PI/2);const flight=new T.Mesh(geo,paving);flight.position.x=f.x1;flight.castShadow=true;flight.receiveShadow=true;flight.name='Continuous garden stairs';root.add(flight);
 }
 // The widened landing meets the garden paving directly, without a grass
 // slot between the stairs, the supported walkway and the terrace edge.
 for(const p of gardenPaths){
  const {top}=gardenStairs,x=(p.x0+p.x1)/2,z=(p.z0+p.z1)/2,width=p.x1-p.x0,length=p.z1-p.z0;
  box(root,x,(top-.18)/2,z,width,top-.18,length,earth);
  const path=box(root,x,top-.09,z,width,.18,length,paving);path.name='Ground-supported footpath';
 }
 root.add(gradedSolid(gardenInfill,gardenInfillHeight,lawn,'Doplnený terén medzi záhradou a chodníkom'));
 root.add(gradedSolid(gardenCornerJoin,gardenCornerJoinHeight,paving,'Spojenie chodníka s príjazdom pri odkvape'));
 // The former retaining wall at x -33 is gone: the lower lawn is levelled over the cellar extension.
 root.add(buildGardenBank(ramp.bottom));
 const planting=createPlanting();
 for(let x=-32;x<34;x+=1.2){if(x<-11||x>13){planting.shrub(x,x>13?18:21);planting.shrub(x,-1.2);planting.tuft(x+.4,x>13?17.6:20.6,2.56,.16)}}
 for(const [x,z] of [[-29,16],[-18,17],[23,17],[31,10]]){planting.tree(x,z);for(let i=0;i<16;i++){const a=i*2.399;planting.tuft(x+Math.cos(a)*.55,z+Math.sin(a)*.55,2.55,.22)}}
 // Illustrative distant planting softens the horizon, outside the project plot.
 for(let i=0;i<40;i++){const a=i*2.399,r=90+(i%7)*11,x=Math.cos(a)*r,z=Math.sin(a)*r;planting.tree(x,z,courtTerrainHeight(x,z,ramp.bottom)??-.06,1+(i%4)*.18,true)}
 for(const [x,z] of [[-64,59],[-64,76],[-49,80],[-27,82],[-7,82],[16,79],[33,72],[36,53]])planting.tree(x,z,courtTerrainHeight(x,z,ramp.bottom)??-.06,.9,true);
 root.add(planting.finish());
 const landscape=buildSportsLandscape();root.add(landscape);
 const site=buildSiteBoundary();root.add(site);
 const wellness=buildOutdoorWellness();root.add(wellness);const architecturalFinish=buildArchitectureFinish();root.add(architecturalFinish);
 // Compact timber play structures visible in the landscape references.
 for(const x of [-24,26]){box(root,x,2.59,15,4.5,.09,4,roof);for(const dx of [-.75,.75])for(const dz of [-.6,.6])box(root,x+dx,3.65,15+dz,.12,2.1,.12,wood);box(root,x,4.55,15,1.8,.12,1.6,wood);for(let i=0;i<5;i++)box(root,x,2.9+i*.3,16-i*.15,1,.08,.15,wood)}

 const photovoltaics=buildPhotovoltaics(roofSurfaces);root.add(photovoltaics);roofs.push(photovoltaics);
 root.userData={reference:'PDF geometry with facade details',estimatedTerrain:true,roofs,roofSurfaces,photovoltaics,deckOutline,deckRails,site,parkingStorage,homes:landscape.userData.homes,wellness,architecturalFinish};return root;
}
