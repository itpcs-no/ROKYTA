import {buildApartmentFurnishings,furnishingsBarrierAt} from './apartment-furnishings.js';
import {applyPoolApartment,buildPoolApartment,apartmentBarrierAt,livingPits} from './pool-apartment.js';
import {applyIndoorWellness,buildIndoorWellness,indoorWellnessBarrierAt,indoorWellness} from './indoor-wellness.js';
import {applyWineCellar,buildWineCellar,cellarBarrierAt as wineCellarBarrierAt,cellar as wineCellar,applyCaretakerOffice,buildCaretakerOffice,caretakerOfficeBarrierAt} from './wine-cellar.js';
import {buildApartmentGuide,markApartmentEntrances,applyGym,buildGym,applyGarageLanding} from './apartments.js';
import {applyApartmentPlan,ZONES as planZones,doorKeepOut} from './apartment-plan.js';
import {buildFrontGardens,frontGardenBarrierAt,buildEntrances,buildEastGarden} from './front-gardens.js';
import {buildWestCellars,westCellarBarrierAt} from './west-cellars.js';
import {addGrassShells,updateGrassShells} from './grass-shells.js';
import {addPeople} from './people.js';
import {buildInstallations} from './installations.js';
import {VARIANT} from './project-geometry.js';
import {buildVariant,garageFlats,guestFlats} from './variants.js';
import {buildForest} from './forest.js';
import {buildSurroundings} from './surroundings.js';
import {buildSeniorGarden} from './senior-garden.js';
import {buildApartmentGarden,buildOrchard} from './lawn-gardens.js';
import {applyCaretakerLayout,buildCaretakerInterior,caretaker,caretakerBarrierAt} from './caretaker-house.js';
import {createDriving} from './driving.js';
import {prepareCarAssets} from './parked-cars.js';
import {surface,glassMaterial,finishSurfaces,updateSurfaceTime,waitForSurfaceImages} from './surface-materials.js';
import {addDaylight} from './daylight.js';
import {createRenderQuality} from './render-quality.js';
import {addSceneReflections} from './scene-reflections.js';
import {batchStaticMeshes} from './static-batching.js';
import {createShadowUpdates} from './stable-shadows.js';
import {architecturalBarrierAt} from './architecture-finish.js';
import {subtractTopSurfaces,rectOutline} from './surface-geometry.js';
import {courtSite,courtBarrierAt} from './court-layout.js';
import {homeAt,homeBarrierAt,homesLevel} from './homes-layout.js';
import {siteBarrierAt,serviceHouse,serviceShed,pavilion,pavilionCeiling} from './site-layout.js';
import {hillsideParking,parkingBays,parkingBlockAt,parkingCeilingHeight,cellarAt,cellars,eastCellars,cellarRows,cellarDoors,parkingBarrierAt,cellarBarrierAt} from './parking-layout.js';
import {curvedParking,curvedAt} from './curved-parking-layout.js';
import * as T from 'three';
import {createWalker} from './avatar.js';
import {garage,ramp,rampHeight,levels,slabThickness,footprints,gardenStairs,exteriorHeight} from './project-geometry.js';
import {buildExterior} from './exterior.js';
import {wellnessBarrierAt,wellnessCeiling,wellnessEntry,wellnessTarget} from './wellness-layout.js';
import {OrbitControls} from './assets/OrbitControls.js';
const $=id=>document.getElementById(id), view=$('view');
try{await start()}catch(e){$('loading').style.display='block';$('loading').textContent='Model sa nepodarilo načítať. Skús obnoviť stránku v prehliadači s podporou WebGL.';console.error(e)}
// Structural columns from the source drawings are fixed: any small free-standing
// element (0.2-0.7 m) removed by a layout change is put back unchanged.
function lockColumns(original,plan,newPlan=false){
 const bb=p=>{const xs=p.map(q=>q[0]),zs=p.map(q=>q[1]);return [Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)]};
 original.forEach((level,f)=>{const have=plan[f].walls.map(bb);
  for(const p of level.walls){const [x0,z0,x1,z1]=bb(p),w=x1-x0,d=z1-z0;if(w<.2||d<.2||w>.7||d>.7||Math.max(w,d)/Math.min(w,d)>1.8)continue;
   const kept=have.some(([a,b,c,e])=>a<=x0+.02&&b<=z0+.02&&c>=x1-.02&&e>=z1-.02);if(kept)continue;
   // V novej dispozícii sa stĺp vracia len tam, kde neprekáža dverám ani oknám a nestojí pri stene.
   if(newPlan&&f<3&&planZones[f].some(m=>(x0+x1)/2>m.x0&&(x0+x1)/2<m.x1&&(z0+z1)/2>m.z0&&(z0+z1)/2<m.z1)){const near=r=>x0<r.x1&&x1>r.x0&&z0<r.z1&&z1>r.z0;if(doorKeepOut(plan,f).some(near)||plan[f].windows.some(([x,z,dx,dz])=>near({x0:x-.3,x1:x+dx+.3,z0:z-.3,z1:z+dz+.3}))||have.some(([a,b,c,e])=>near({x0:a-.25,x1:c+.25,z0:b-.25,z1:e+.25})))continue}
   plan[f].walls.push(p.map(q=>[...q]))}});
}
async function start(){
const [furnishingData,data,,apartmentInfo]=await Promise.all([fetch('./assets/furniture-layout.json').then(r=>{if(!r.ok)throw Error('furniture layout');return r.json()}),fetch('./assets/model.json').then(r=>{if(!r.ok)throw Error('model');return r.json()}),prepareCarAssets(),fetch('./assets/apartments.json').then(r=>r.ok?r.json():null).catch(()=>null)]);
if(VARIANT){const names={dss:['Dom seniorov','1. NP · vstup, návštevy, jedáleň, ošetrovňa','2. NP · izby obyvateľov','3. NP · izby obyvateľov a hosťovská izba'],medirok:['Medicentrum MediRok','1. NP · ambulancie a rehabilitácia','2. NP · lôžková časť','3. NP · lôžková časť']}[VARIANT]||[];if(names.length){const o=$('floor').options;[1,2,3,4].forEach((k,i)=>{if(o[k]&&names[i+1])o[k].textContent=names[i+1]});if(o[4])o[4].textContent='4. NP · technické zázemie, strecha s fotovoltikou';const st=document.querySelector('.brand span:last-child');if(st)st.textContent=names[0]+' · priestorová prehliadka';document.title=names[0]+' – 3D model'}}
data.forEach((level,i)=>level.base=levels[i]);let originalPlan;
if(VARIANT){const V=buildVariant(VARIANT,data);data.splice(0,data.length,...V.data);data.forEach((level,i)=>level.base=levels[i]);furnishingData.floors=V.furn.floors;guestFlats(data,furnishingData);originalPlan=JSON.parse(JSON.stringify(data));}
else{garageFlats(data,furnishingData);originalPlan=JSON.parse(JSON.stringify(data));applyCaretakerLayout(data);applyPoolApartment(data);applyIndoorWellness(data);applyGym(data);applyWineCellar(data);applyCaretakerOffice(data);applyApartmentPlan(data,furnishingData);applyGarageLanding(data);lockColumns(originalPlan,data,true);if(apartmentInfo)markApartmentEntrances(data,apartmentInfo);}
const renderer=new T.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.setClearColor(0xdce6eb);view.append(renderer.domElement);renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();const camera=new T.PerspectiveCamera(48,innerWidth/innerHeight,.35,1600);const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxDistance=150;controls.minDistance=2;controls.maxPolarAngle=Math.PI*.49;controls.target.set(0,3,-3);
const daylight=addDaylight(scene,renderer);const renderQuality=createRenderQuality(renderer);let atmosphereTime=0;
const updateShadows=createShadowUpdates(renderer);
$('quality').onchange=()=>{renderQuality.setQuality($('quality').value);const size=$('quality').value==='smooth'||innerWidth<800?2048:4096;if(daylight.sun.shadow.mapSize.x!==size){daylight.sun.shadow.map?.dispose();daylight.sun.shadow.map=null;daylight.sun.shadow.mapSize.set(size,size);renderer.shadowMap.needsUpdate=true}};
const mat=surface('plaster'),sideMat=mat,slabMat=surface('paving'),glassMat=glassMaterial(),frameMat=new T.MeshStandardMaterial({color:0x30383b,metalness:.72,roughness:.3});
function box(g,x,y,z,w,h,d,m){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);mesh.castShadow=!m.transparent;mesh.receiveShadow=true;g.add(mesh);return mesh}
const ground=box(scene,0,-.5,0,210,.5,190,new T.MeshStandardMaterial({color:0xbccbc2,roughness:1}));const grid=new T.GridHelper(160,32,0xb1c1be,0xc5d1cc);grid.position.y=-.235;scene.add(grid);
const exterior=buildExterior();scene.add(exterior);const frontGardens=buildFrontGardens();if(!VARIANT){scene.add(frontGardens);scene.add(buildEntrances());}scene.add(buildEastGarden());scene.add(buildWestCellars());const forest=buildForest();forest.add(buildSurroundings());if(VARIANT==='dss')forest.add(buildSeniorGarden());else if(VARIANT==='medirok')forest.add(buildSeniorGarden({greenhouse:false}));else forest.add(buildApartmentGarden());forest.add(buildOrchard());scene.add(forest);const installations=buildInstallations(data,furnishingData);scene.add(installations);
const groups=[],floorMeshes=[],roofMeshes=[],doorPivots=[],extraInteriors=[];
const doorMat=surface('wood'),jambMat=new T.MeshStandardMaterial({color:0xe1dfd7,roughness:.58}),handleMat=new T.MeshStandardMaterial({color:0x899399,metalness:.9,roughness:.22});
const entranceDoorMat=new T.MeshStandardMaterial({color:0xc3262e,roughness:.42,emissive:0x5a0a0d,emissiveIntensity:.35});entranceDoorMat.name='Vstupné dvere bytov';
const loader=new T.TextureLoader();const textures=[];const curtainMat=new T.MeshStandardMaterial({color:0xe6e1d3,roughness:1,side:T.DoubleSide});curtainMat.name='Ľanové záclony';
for(let f=0;f<4;f++){
 const group=new T.Group();group.position.y=data[f].base;scene.add(group);groups.push(group);floorMeshes[f]=[];roofMeshes[f]=[];
 const texture=loader.load(`assets/plan${f+1}.png`);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=renderer.capabilities.getMaxAnisotropy();textures.push(texture);
 for(const poly of data[f].walls){const shape=new T.Shape();poly.forEach((p,i)=>i?shape.lineTo(p[0],-p[1]):shape.moveTo(p[0],-p[1]));shape.closePath();const geo=new T.ExtrudeGeometry(shape,{depth:data[f].wallHeight||2.55,bevelEnabled:false});geo.rotateX(-Math.PI/2);const bounds=geo.boundingBox;const south=poly.every(p=>p[0]>-8.5&&p[0]<10.8&&p[1]>-1.8&&p[1]<16.3);const wallMaterial=f===2&&south?surface('stone'):sideMat;const mesh=new T.Mesh(geo,[mat,wallMaterial]);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);}
 for(const d of data[f].doors||[]){
  const [hx,hz]=d.hinge,[cx,cz]=d.closed,[ox,oz]=d.open;
  const closed=-Math.atan2(cz-hz,cx-hx),opened=-Math.atan2(oz-hz,ox-hx),height=d.height;
  const pivot=new T.Group();pivot.position.set(hx,0,hz);pivot.rotation.y=opened;group.add(pivot);pivot.name=d.name||'';pivot.userData={closed,opened,floor:f};doorPivots.push(pivot);
  box(pivot,d.width/2,height/2,0,Math.max(.1,d.width-.035),height-.025,.038,d.entrance?entranceDoorMat:doorMat);if(d.entrance)pivot.name='Vstupné dvere · '+d.entrance;
  box(pivot,d.width-.12,1.02,.045,.1,.025,.035,handleMat);box(pivot,d.width-.12,1.02,-.045,.1,.025,.035,handleMat);
  const frame=new T.Group();frame.position.set(hx,0,hz);frame.rotation.y=closed;group.add(frame);
  for(const x of [-.025,d.width+.025])box(frame,x,height/2,0,.045,height,.12,jambMat);
  box(frame,d.width/2,height+.025,0,d.width+.095,.055,.12,jambMat);
  const lintelHeight=(data[f].wallHeight||2.55)-height-.06;if(lintelHeight>0)box(frame,d.width/2,height+.06+lintelHeight/2,0,d.width,lintelHeight,.12,mat);
 }
 for(const w of data[f].windows){const [x,z,dx,dz]=w,bottom=w[4]??.1,windowHeight=w[5]??2.1,windowTop=bottom+windowHeight;const cx=x+dx/2,cz=z+dz/2;const horizontal=dx>dz,start=horizontal?x:z,end=start+(horizontal?dx:dz);let panes=[[start,end]];
 for(const d of data[f].doors||[]){const a=d.hinge,b=d.closed;const along=horizontal?Math.abs(a[1]-b[1])<.02:Math.abs(a[0]-b[0])<.02;const near=horizontal?Math.abs(a[1]-cz)<.5:Math.abs(a[0]-cx)<.5;if(!along||!near)continue;const da=Math.min(a[horizontal?0:1],b[horizontal?0:1])-.025,db=Math.max(a[horizontal?0:1],b[horizontal?0:1])+.025;panes=panes.flatMap(([l,r])=>db<=l||da>=r?[[l,r]]:[[l,Math.max(l,da)],[Math.min(r,db),r]].filter(([a,b])=>b-a>.025))}
 for(const [l,r] of panes){
  const pcx=horizontal?(l+r)/2:cx,pcz=horizontal?cz:(l+r)/2,pw=horizontal?r-l:dx,pd=horizontal?dz:r-l;
  box(group,pcx,bottom+windowHeight/2,pcz,horizontal?r-l:.045,windowHeight,horizontal?.045:r-l,glassMat);
  box(group,pcx,bottom/2,pcz,pw,bottom,pd,mat);
  const head=(data[f].wallHeight||2.55)-windowTop;box(group,pcx,windowTop+head/2,pcz,pw,head,pd,mat);
  for(const y of [bottom+.0225,windowTop-.0225])box(group,pcx,y,pcz,horizontal?r-l:.065,.045,horizontal?.065:r-l,frameMat);
  for(const edge of [l+.022,r-.022])box(group,horizontal?edge:cx,bottom+windowHeight/2,horizontal?cz:edge,horizontal?.045:.065,windowHeight,horizontal?.065:.045,frameMat);
  if(r-l>2.6)box(group,pcx,bottom+windowHeight/2,pcz,horizontal?.045:.08,windowHeight,horizontal?.08:.045,frameMat);
  const occupied=(xx,zz)=>footprints[f].some(([a,b,c,d])=>xx>a&&xx<c&&zz>b&&zz<d),positive=occupied(pcx+(horizontal?0:.5),pcz+(horizontal?.5:0)),negative=occupied(pcx-(horizontal?0:.5),pcz-(horizontal?.5:0));
  if(positive!==negative){const sign=positive?-1:1;box(group,pcx+(horizontal?0:sign*.1),bottom-.017,pcz+(horizontal?sign*.1:0),horizontal?r-l+.10:.28,.036,horizontal?.28:r-l+.10,jambMat);}
  if(positive!==negative&&f>0&&f<3&&r-l>1.5&&Math.abs(Math.round(l*2))%3!==0){const sign=positive?-1:1,width=Math.min(.62,(r-l)*.23);
   for(const start of [l+.05,r-.05-width]){const points=[],indices=[];for(let i=0;i<=12;i++){const along=start+width*i/12,fold=Math.cos(i*Math.PI)*.024,across=(horizontal?pcz:pcx)-sign*(.16+fold);points.push(horizontal?along:across,.22,horizontal?across:along,horizontal?along:across,2.14,horizontal?across:along);if(i){const a=(i-1)*2;indices.push(a,a+2,a+1,a+1,a+2,a+3)}}const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(points,3));geometry.setIndex(indices);geometry.computeVertexNormals();const curtain=new T.Mesh(geometry,curtainMat);curtain.castShadow=true;curtain.receiveShadow=true;group.add(curtain)}
  }


 }
 }

 // The former indoor pool is closed with the same continuous ground-floor slab.
 for(const [i,[x,z,x1,z1]] of footprints[f].entries()){
  const slab=box(group,(x+x1)/2,-slabThickness/2,(z+z1)/2,x1-x,slabThickness,z1-z,f===1&&i===3?surface('wood'):slabMat);
  if(i)subtractTopSurfaces(slab,footprints[f].slice(0,i).map(([x0,z0,x1,z1])=>rectOutline({x0,z0,x1,z1})),true);
  floorMeshes[f].push(slab);
 }
 if(f===0)for(const slab of floorMeshes[0])subtractTopSurfaces(slab,livingPits.map(p=>rectOutline(p)),true);
 group.add(buildApartmentFurnishings(f,furnishingData.floors[f]));
 if(f===0&&!VARIANT){group.add(buildPoolApartment());const extra=[buildIndoorWellness(),buildWineCellar(),buildGym()];for(const g of extra){group.add(g);extraInteriors.push(g)}}
 if(f===1&&!VARIANT){const office=buildCaretakerOffice();group.add(office);extraInteriors.push(office)}
 const geo=new T.PlaneGeometry(62,52);geo.rotateX(-Math.PI/2);const plan=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,transparent:true,opacity:.94,depthWrite:false}));plan.position.set(.175,.016,0);plan.visible=false;group.add(plan);group.userData.plan=plan;
}
const walker=createWalker();scene.add(walker.root);walker.root.visible=false;const nav=new T.Vector3();let walkingTime=0,jumpOffset=0,jumpVelocity=0;
let selected='all', mode='orbit', yaw=0,pitch=-.45,walkDistance=5.5,keys={},drag=null;const clock=new T.Clock();
function setDoors(){renderer.shadowMap.needsUpdate=true;doorPivots.forEach(p=>p.rotation.y=$('doors').checked?p.userData.opened:p.userData.closed);exterior.userData.parkingStorage.userData.setDoors($('doors').checked);exterior.userData.homes.userData.setDoors($('doors').checked)}
$('doors').onchange=setDoors;
$('gate').onchange=()=>{exterior.userData.site.userData.setGate($('gate').checked);renderer.shadowMap.needsUpdate=true};
$('poolCover').onchange=()=>exterior.userData.wellness.userData.setEnclosureOpen($('poolCover').checked);
$('installations').onchange=()=>{installations.visible=$('installations').checked;const s=installations.userData.summary;if(installations.visible)$('hint').textContent=`Inštalácie: ${s.stacks} inštalačných šácht pre ${s.fixtures} zariaďovacích predmetov, ${Math.round(s.branchLength)} m pripojovacieho potrubia. Oranžovo ${s.longBranches} dlhých prípojok nad 6 m. Hnedá kanalizácia, modrá studená, červená teplá voda, sivé vetranie.`};
$('secondaryGate').onchange=()=>{exterior.userData.site.userData.setSecondaryGate($('secondaryGate').checked);renderer.shadowMap.needsUpdate=true};
function status(){walker.root.visible=mode==='walk'&&!driving.active&&$('figure').checked;$('startWalk').textContent=mode==='walk'?'Ukončiť prechádzku':'Prejsť sa s panáčikom';$('status').textContent=`${selected==='all'?'Celá budova':`${selected+1}. NP`} · ${mode==='walk'?'WASD · pohyb':'obhliadka'}`;$('orbit').classList.toggle('active',mode==='orbit');$('walk').classList.toggle('active',mode==='walk');document.body.classList.toggle('walking',mode==='walk')}
function visibility(){document.body.classList.toggle('has-floor',selected!=='all');renderer.shadowMap.needsUpdate=true;exterior.visible=selected==='all'||mode==='walk';ground.visible=selected!=='all'&&selected!==0;grid.visible=selected!=='all'&&selected!==0;renderer.clippingPlanes=$('cutaway').checked?[new T.Plane(new T.Vector3(0,-1,0),2.55)]:[];for(let f=0;f<4;f++){groups[f].visible=selected==='all'||selected===f||(mode==='walk'&&f<selected);groups[f].userData.plan.visible=$('plan').checked&&selected===f} $('maptitle').textContent=`${(selected==='all'?1:selected)+1}. NP`;$('mapimg').src=`assets/plan${(selected==='all'?1:selected)+1}.png`;status()}
function orbitHome(top=false){driving.leave();jumpOffset=jumpVelocity=0;mode='orbit';camera.near=.35;camera.updateProjectionMatrix();visibility();controls.enabled=true;const y=selected==='all'?4:data[selected].base;camera.up.set(0,1,0);camera.position.set(top?0:61,top?95:40,top?-.01:63);controls.target.set(0,y,-1);if(selected==='all'&&!top){controls.target.set(-8,3,-8);const direction=new T.Vector3(-58,28,-65),distance=Math.max(direction.length(),36/(Math.tan(camera.fov*Math.PI/360)*camera.aspect));camera.position.copy(controls.target).addScaledVector(direction.normalize(),distance);controls.maxDistance=Math.max(220,distance*1.25)}controls.update();$('dot').style.display='none';$('hint').textContent='Ťahaním otáčaj model. Kolieskom približuj. Pravým tlačidlom posúvaj.';status()}
function walkAt(x=2.3,z=-4.1,outside=false){if(selected==='all'&&!outside){selected=1;$('floor').value='1';visibility()}driving.leave();jumpOffset=jumpVelocity=0;mode='walk';camera.near=.12;camera.updateProjectionMatrix();controls.enabled=false;nav.set(x,(selected==='all'?0:data[selected].base)+1.65,z);camera.position.copy(nav);yaw=0;pitch=$('figure').checked?-.45:0;camera.rotation.order='YXZ';camera.rotation.set(0,0,0);$('hint').textContent='WASD / šípky: pohyb · ťahanie myšou: pohľad do strán aj hore/dole · koliesko: vzdialenosť · medzerník: skok · E: nastúpiť/vystúpiť · Shift: beh · Esc: obhliadka. Podlažie zmeníš hore; klik do mapy ťa premiestni.';visibility();status();$('panel').classList.remove('open')}
$('figure').onchange=()=>{pitch=$('figure').checked?-.45:0;status()};$('startWalk').onclick=()=>mode==='walk'?orbitHome():selected==='all'?walkAt(5,-31,true):walkAt();
$('floor').onchange=()=>{selected=$('floor').value==='all'?'all':Number($('floor').value);$('cutaway').checked=false;visibility();if(mode==='walk'){if(selected==='all')walkAt(5,-31,true);else walkAt(selected===3?1:2.3,selected===3?-5:-4.1)}else orbitHome()};$('orbit').onclick=()=>orbitHome();$('walk').onclick=()=>selected==='all'?walkAt(5,-31,true):walkAt();$('top').onclick=()=>orbitHome(true);$('reset').onclick=()=>orbitHome();$('plan').onchange=visibility;$('cutaway').onchange=visibility;$('panelToggle').onclick=()=>$('panel').classList.toggle('open');
$('apartmentView').onclick=()=>{selected=0;$('floor').value='0';$('cutaway').checked=true;$('plan').checked=false;orbitHome();controls.target.set(-12.3,0,-16.2);camera.position.set(-13,24,-.5);controls.update();$('panel').classList.remove('open')};
$('apartmentWalk').onclick=()=>{selected=0;$('floor').value='0';$('cutaway').checked=false;$('plan').checked=false;walkAt(-6.8,-12.0);yaw=0;pitch=-.2};
$('poolView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();const target=new T.Vector3(wellnessTarget.x,wellnessTarget.y,wellnessTarget.z),direction=new T.Vector3(-.85,1.2,-1).normalize(),distance=Math.max(39,15/Math.sin(Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(camera.aspect,1))));controls.target.copy(target);camera.position.copy(target).addScaledVector(direction,distance);controls.maxDistance=Math.max(150,distance*1.2);controls.update();$('panel').classList.remove('open')};
$('poolWalk').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(wellnessEntry.x,wellnessEntry.z,true);yaw=0;pitch=-.4};
$('caretakerWalk').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(caretaker.x1+1.3,caretaker.entry.z,true);yaw=Math.PI/2;pitch=-.28};
$('garageView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;visibility();orbitHome();camera.position.set(20,10,35);controls.target.set(-4,3,20);controls.update()};
$('courtsView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();const direction=new T.Vector3(56,35.4,-38).normalize(),right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),direction).normalize(),distance=Math.max(85,40/Math.sin(Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(camera.aspect,1))));controls.target.set(-17,8.6,62);camera.position.copy(controls.target).addScaledVector(direction,distance);controls.maxDistance=Math.max(150,distance*1.2);controls.update()};
$('courtsWalk').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(courtSite.stairs.x,49,true);yaw=Math.PI;pitch=-.25};
$('entranceView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();camera.position.set(85,28,7);controls.target.set(36,2,26);controls.update()};
$('secondaryEntranceView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();const direction=new T.Vector3(1,1.1,-.6).normalize(),distance=Math.max(91,38/Math.sin(Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(camera.aspect,1))));controls.target.set(39,1,-2);camera.position.copy(controls.target).addScaledVector(direction,distance);controls.maxDistance=Math.max(150,distance*1.2);controls.update();$('panel').classList.remove('open')};
$('serviceView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();const x=(serviceHouse.x1+serviceShed.x0)/2,z=(serviceHouse.z1+serviceShed.z0)/2;camera.position.set(x-29,30,z+30);controls.target.set(x+7,1,z);controls.update()};
$('pavilionView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();const target=new T.Vector3(pavilion.target.x,pavilion.target.y,pavilion.target.z),direction=new T.Vector3(16,6.5,11).normalize(),distance=Math.max(19,6.5/Math.sin(Math.atan(Math.tan(camera.fov*Math.PI/360)*Math.min(camera.aspect,1))));controls.target.copy(target);camera.position.copy(target).addScaledVector(direction,distance);controls.update();$('panel').classList.remove('open')};
$('pavilionWalk').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(pavilion.entry.x,pavilion.entry.z,true);yaw=Math.PI/2;pitch=-.18};
$('heroView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();$('panel').classList.remove('open')};
$('wellnessView').onclick=()=>$('poolView').onclick();$('housesView').onclick=()=>$('courtsView').onclick();$('panelClose').onclick=()=>$('panel').classList.remove('open');
$('entranceWalk').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(49,30.5,true);yaw=Math.PI/2;pitch=-.3};
$('map').onclick=e=>{const r=$('map').getBoundingClientRect();walkAt((e.clientX-r.left)/r.width*62-30.825,(e.clientY-r.top)/r.height*52-26);$('panel').classList.remove('open')};
const canvas=renderer.domElement;canvas.addEventListener('pointerdown',e=>{if(mode==='walk'){drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId)}});canvas.addEventListener('pointermove',e=>{if(drag&&mode==='walk'){yaw-=(e.clientX-drag.x)*.004;pitch=Math.max(-1.35,Math.min(1.35,pitch-(e.clientY-drag.y)*.004));drag.x=e.clientX;drag.y=e.clientY}});canvas.addEventListener('pointerup',()=>drag=null);canvas.addEventListener('pointercancel',()=>drag=null);canvas.addEventListener('lostpointercapture',()=>drag=null);canvas.addEventListener('contextmenu',e=>{if(mode==='walk')e.preventDefault()});canvas.addEventListener('wheel',e=>{if(mode==='walk'&&$('figure').checked){e.preventDefault();walkDistance=Math.max(2,Math.min(10,walkDistance*Math.exp(e.deltaY*.001))) }},{passive:false});
const cars=exterior.getObjectByName('Cars in covered parking');
const driving=createDriving(cars,exteriorHeight,(x,z)=>canMove(x,z));
function useCar(){
 if(mode!=='walk'||jumpOffset>0)return;
 if(driving.active){
  const car=driving.active;let exit=null;
  for(const [side,back] of [[1.7,0],[-1.7,0],[0,3],[0,-3]]){const x=car.position.x+side*Math.cos(car.rotation.y)+back*Math.sin(car.rotation.y),z=car.position.z-side*Math.sin(car.rotation.y)+back*Math.cos(car.rotation.y);if(canMove(x,z)&&Math.abs(exteriorHeight(x,z)-car.position.y)<.3&&!cars.children.some(c=>c!==car&&Math.hypot(x-c.position.x,z-c.position.z)<1.4)){exit={x,z};break}}
  if(!exit){$('status').textContent='Na vystúpenie tu nie je miesto.';return}
  driving.leave();nav.set(exit.x,exteriorHeight(exit.x,exit.z)+1.65,exit.z);status();return;
 }
 const car=driving.nearest(nav);if(!car){$('status').textContent='Príď bližšie k autu alebo klikni na K autám.';return}
 selected='all';$('floor').value='all';driving.enter(car);nav.set(car.position.x,car.position.y+1.65,car.position.z);yaw=car.rotation.y;pitch=-.35;walkDistance=7;visibility();
}
$('carsView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(parkingBays[0].x,33.8,true);yaw=Math.PI;pitch=-.25};
$('carDetail').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();const car=cars.children[0],target=car.position.clone().add(new T.Vector3(0,.65,0)),offset=new T.Vector3(1.3,1.1,-4.4).applyAxisAngle(new T.Vector3(0,1,0),car.rotation.y);offset.setLength(Math.max(offset.length(),1.9/(Math.tan(camera.fov*Math.PI/360)*camera.aspect)));controls.target.copy(target);camera.position.copy(target).add(offset);controls.update();$('panel').classList.remove('open')};
$('parkingView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;orbitHome();const a=curvedParking.cx-curvedParking.frontRadius-curvedParking.depth,b=hillsideParking.blocks.at(-1).x1,wide=innerWidth>760,center=(a+b)/2+(wide?10:0),distance=Math.max(63,((b-a)/2+(wide?16:6))/(Math.tan(camera.fov*Math.PI/360)*camera.aspect));controls.maxDistance=Math.max(150,distance*1.25);camera.position.set(center,3.7+distance*.43,36-distance);controls.target.set(center,3.7,31);controls.update();$('panel').classList.remove('open')};
$('cellarsView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(cellarDoors[0].x+cellars.doorWidth/2,cellars.front-1.4,true);yaw=Math.PI;pitch=-.25};
$('eastCellarsView').onclick=()=>{selected='all';$('floor').value='all';$('cutaway').checked=false;walkAt(eastCellars.x0+eastCellars.pitch/2,eastCellars.front-1.4,true);yaw=Math.PI;pitch=-.25;$('panel').classList.remove('open')};
$('enterCar').onclick=useCar;
const cutawayView=(target,position)=>{selected=0;$('floor').value='0';$('cutaway').checked=true;$('plan').checked=false;orbitHome();controls.target.set(...target);camera.position.set(...position);controls.update();visibility();$('panel').classList.remove('open')};
$('innerWellnessView').onclick=()=>cutawayView([-24.2,0,-18.4],[-17.5,17,-4.5]);
$('innerWellnessWalk').onclick=()=>{selected=0;$('floor').value='0';$('cutaway').checked=false;$('plan').checked=false;walkAt(indoorWellness.entry.x,indoorWellness.entry.z);yaw=-Math.PI/2;pitch=-.2;$('panel').classList.remove('open')};
$('cellarView').onclick=()=>cutawayView([-7.6,0,19.6],[-1,16,33]);
const apartmentGuide=VARIANT?{setTints(){},setWalk(){}}:buildApartmentGuide(scene,data,$,apartmentInfo,groups);$('apTints').onchange=()=>apartmentGuide.setTints($('apTints').checked);apartmentGuide.setWalk((x,z)=>{walkAt(x,z);$('panel').classList.remove('open')});
$('cellarWalk').onclick=()=>{selected=0;$('floor').value='0';$('cutaway').checked=false;$('plan').checked=false;walkAt(wineCellar.entry.x,wineCellar.entry.z);yaw=Math.PI;pitch=-.15;$('panel').classList.remove('open')};
const mapped={ArrowUp:'w',ArrowDown:'s',ArrowLeft:'a',ArrowRight:'d'};window.addEventListener('keydown',e=>{if(['INPUT','SELECT','TEXTAREA'].includes(e.target.tagName))return;const k=mapped[e.key]||e.key.toLowerCase();if(mode==='walk'&&e.code==='Space'){e.preventDefault();if(!e.repeat&&!driving.active&&jumpOffset===0)jumpVelocity=4.2}if(mode==='walk'&&k==='e'&&!e.repeat){e.preventDefault();useCar()}keys[k]=true;if(mode==='walk'&&['w','a','s','d'].includes(k))e.preventDefault();if(e.key==='Escape')orbitHome()});window.addEventListener('keyup',e=>{keys[mapped[e.key]||e.key.toLowerCase()]=false});window.addEventListener('blur',()=>{keys={};drag=null});document.querySelectorAll('[data-move]').forEach(b=>{b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.move]=true};b.onpointerup=b.onpointercancel=()=>keys[b.dataset.move]=false});
function inside(x,z,p){let c=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
function canMove(x,z){
 if($('free').checked)return true;
 if(architecturalBarrierAt(x,z,nav.y-1.65))return false;
 if(selected==='all'&&(parkingBarrierAt(x,z,nav.y-1.65,ramp.bottom)||cellarBarrierAt(x,z,nav.y-1.65,$('doors').checked)))return false;
 if(selected==='all'&&(courtBarrierAt(x,z)||wellnessBarrierAt(x,z)||frontGardenBarrierAt(x,z)))return false;
 if(selected==='all'&&homeBarrierAt(x,z,$('doors').checked))return false;
 if(selected==='all'&&siteBarrierAt(x,z,$('gate').checked,$('secondaryGate').checked))return false;
 const floor=selected==='all'?(nav.y-1.65>2.5?1:0):selected;
 if(furnishingsBarrierAt(x,z,nav.y-1.65)||caretakerBarrierAt(x,z,nav.y-1.65)||apartmentBarrierAt(x,z,nav.y-1.65))return false;
 if(floor===0&&(indoorWellnessBarrierAt(x,z,nav.y-1.65)||wineCellarBarrierAt(x,z,nav.y-1.65)))return false;
 if(floor===1&&caretakerOfficeBarrierAt(x,z,nav.y-1.65))return false;
 if(selected==='all'&&westCellarBarrierAt(x,z,nav.y-1.65))return false;
 if(selected!=='all'){
  let supported=footprints[floor].some(([a,b,c,d])=>x>=a+.15&&x<=c-.15&&z>=b+.15&&z<=d-.15);
  if(floor===2)supported ||= inside(x,z,exterior.userData.deckOutline);
  if(floor<2)supported ||= x>-28.68&&x<28.68&&z>-24.63&&z<-22.9;
  if(!supported)return false;
 }
 for(const d of data[floor].doors||[]){const end=$('doors').checked?d.open:d.closed;const a=d.hinge,dx=end[0]-a[0],dz=end[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<.17)return false}
 return !data[floor].walls.some(p=>[[0,0],[.18,0],[-.18,0],[0,.18],[0,-.18]].some(o=>inside(x+o[0],z+o[1],p)));
}
const cameraRay=new T.Raycaster(),cameraTarget=new T.Vector3(),cameraDirection=new T.Vector3();
function coveredCeiling(x=nav.x,z=nav.z,foot=nav.y-1.65){
 const shelter=pavilionCeiling(x,z);if(shelter!==null)return shelter;
 const wellness=wellnessCeiling(x,z);if(wellness!==null)return wellness;
 if(parkingBlockAt(x,z)&&foot<parkingCeilingHeight(x,z,ramp.bottom)+.1)return parkingCeilingHeight(x,z,ramp.bottom);
 const cellar=cellarAt(x,z);if(cellar&&foot<cellar.ceiling+.05)return cellar.ceiling;
 if(homeAt(x,z))return homesLevel+2.98;
 return null;
}
function keepCoveredCamera(eyeY){
 if(selected!=='all')return;
 const ceiling=coveredCeiling(),foot=nav.y-1.65;
 const nearParking=foot<parkingCeilingHeight(nav.x,nav.z,ramp.bottom)+.1&&((nav.z>hillsideParking.front-8&&nav.z<hillsideParking.back+1&&hillsideParking.blocks.some(b=>nav.x>b.x0-4&&nav.x<b.x1+4))||curvedAt(nav.x,nav.z,5));
 const nearCellars=cellarRows.some(c=>foot<c.ceiling+.05&&nav.x>c.x0-3&&nav.x<c.x1+3&&nav.z>c.front-6&&nav.z<c.back+1);
 const nearHome=homeAt(nav.x,nav.z,4);
 const nearWellness=wellnessCeiling(nav.x,nav.z)!==null;
 const nearPavilion=nav.x>serviceShed.x0-2&&nav.x<serviceShed.x1+3&&nav.z>serviceShed.z0-2&&nav.z<serviceShed.z1+2;
 if(!nearParking&&!nearCellars&&!nearHome&&!nearWellness&&!nearPavilion)return;
 if(ceiling!==null)camera.position.y=Math.min(camera.position.y,ceiling-.18);
 cameraTarget.set(nav.x,eyeY-.35,nav.z);cameraDirection.subVectors(camera.position,cameraTarget);const distance=cameraDirection.length();cameraDirection.normalize();
 cameraRay.set(cameraTarget,cameraDirection);cameraRay.far=distance;
 const hit=cameraRay.intersectObjects(nearPavilion?exterior.userData.site.userData.pavilion.userData.occluders:nearWellness?exterior.userData.wellness.userData.occluders:nearHome?exterior.userData.homes.userData.occluders:exterior.userData.parkingStorage.userData.occluders,false)[0];
 if(hit)camera.position.copy(cameraTarget).addScaledVector(cameraDirection,Math.max(.4,hit.distance-.16));
 camera.lookAt(cameraTarget);
}
finishSurfaces(scene,renderer);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderQuality.resize()}window.addEventListener('resize',resize);setDoors();visibility();orbitHome();const snapshot=location.hash.startsWith('#snapshot');if(snapshot&&!/shadows=1/.test(location.hash)){renderer.shadowMap.enabled=false}if(renderer.isWebGLRenderer){$('loading').textContent='Dokončujem materiály a odrazy…';await Promise.all([waitForSurfaceImages(),daylight.ready]);if(!snapshot)addSceneReflections(scene,renderer);renderer.shadowMap.needsUpdate=true}const batching=groups.map((group,i)=>batchStaticMeshes(group,[...floorMeshes[i],group.userData.plan]));batching.push(batchStaticMeshes(exterior));const shelter=exterior.userData.site.userData.pavilion;shelter.userData.batching=batchStaticMeshes(shelter);const curved=exterior.userData.parkingStorage.userData.curved;curved.children.filter(o=>o.isGroup).forEach(g=>batchStaticMeshes(g));curved.userData.batching=batchStaticMeshes(curved);for(const g of [...extraInteriors,frontGardens])g.userData.batching=batchStaticMeshes(g);scene.userData.batching=batching;addGrassShells(scene);const people=addPeople(scene);$('loading').style.display='none';if(snapshot){const q=new URLSearchParams(location.hash.slice(1)),ui=q.get('ui');if(q.get('probe')){scene.updateMatrixWorld(true);const rc=new T.Raycaster();rc.camera=camera;for(const p of q.get('probe').split(';')){const [x,z]=p.split(',').map(Number);rc.set(new T.Vector3(x,20,z),new T.Vector3(0,-1,0));const hits=rc.intersectObjects(scene.children,true).slice(0,3);console.warn('PROBE',p,hits.map(h=>(h.object.name||h.object.parent?.name||'?')+'@'+h.point.y.toFixed(2)+' '+h.object.geometry?.type+JSON.stringify(h.object.geometry?.parameters||{})+' pos '+h.object.position.toArray().map(v=>v.toFixed(2))+' mat '+(h.object.material?.name||h.object.material?.color?.getHexString())).join(' | '))}}if(q.get('grid')){const y=+q.get('grid')||3.5,g=new T.GridHelper(200,40,0xff2200,0xffaa00);g.position.y=y;g.material.depthTest=false;g.renderOrder=99;scene.add(g);
 for(let x=-100;x<=100;x+=10)for(let z=-100;z<=100;z+=10){if((x/10+z/10)%2)continue;const c=document.createElement('canvas');c.width=128;c.height=64;const t=c.getContext('2d');t.fillStyle='#000a';t.fillRect(0,0,128,64);t.fillStyle='#fff';t.font='bold 26px sans-serif';t.fillText(x+','+z,6,42);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),depthTest:false}));s.scale.set(5,2.5,1);s.position.set(x,y+.5,z);s.renderOrder=100;scene.add(s)}}if(q.get('floor')){$('floor').value=q.get('floor');$('floor').onchange();$('cutaway').checked=true;visibility()}for(const id of (ui||'').split(',').filter(Boolean)){const el=$(id);if(el.type==='checkbox'){el.checked=!el.checked;el.onchange?.()}else el.onclick()}if(mode==='walk'){walker.root.visible=true;walker.root.position.set(nav.x,nav.y-1.65,nav.z);walker.root.rotation.y=yaw;walker.animate(1,true);walker.animate(1.18,true);camera.position.set(nav.x+Math.sin(yaw)*2.6+.9,nav.y+.15,nav.z+Math.cos(yaw)*2.6);camera.lookAt(nav.x,nav.y-.55,nav.z)}const v=q.get('snapshot')?.split(',').map(Number);if(v?.length===6){camera.position.set(v[0],v[1],v[2]);controls.target.set(v[3],v[4],v[5]);controls.update()}renderer.setPixelRatio(1);updateGrassShells(camera);people.update(3.2);renderer.render(scene,camera);document.title='SNAPSHOT-READY';return}renderer.setAnimationLoop(()=>{updateGrassShells(camera);people.update(performance.now()/1000);
 const dt=Math.min(clock.getDelta(),.05);atmosphereTime+=dt;updateSurfaceTime(atmosphereTime);exterior.userData.wellness.userData.update(dt);if(exterior.userData.wellness.userData.enclosureMoving)renderer.shadowMap.needsUpdate=true;
 if(mode==='walk'){
  if(selected==='all')nav.y=exteriorHeight(nav.x,nav.z,nav.y-1.65)+1.65;
  const f=(keys.w?1:0)-(keys.s?1:0),r=(keys.d?1:0)-(keys.a?1:0),norm=Math.hypot(f,r)||1,speed=(keys.shift?6:2.7)*dt/norm;
  const dx=(-Math.sin(yaw)*f+Math.cos(yaw)*r)*speed,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*r)*speed;
  const x=Math.max(-110,Math.min(110,nav.x+dx)),z=Math.max(-110,Math.min(110,nav.z+dz));
  if(driving.active){
   const heading=driving.active.rotation.y;driving.update(dt,f,-r,!!keys[' ']);yaw+=driving.active.rotation.y-heading;
   nav.set(driving.active.position.x,driving.active.position.y+1.65,driving.active.position.z);
   $('status').textContent=`Auto · ${Math.round(Math.abs(driving.speed)*3.6)} km/h · E: vystúpiť · medzerník: brzda`;
  }else{
   if(canMove(x,nav.z))nav.x=x;if(canMove(nav.x,z))nav.z=z;
   if(selected==='all')nav.y=exteriorHeight(nav.x,nav.z,nav.y-1.65)+1.65;
   if(jumpVelocity!==0||jumpOffset>0){
    jumpVelocity-=12*dt;jumpOffset=Math.max(0,jumpOffset+jumpVelocity*dt);const ceiling=coveredCeiling();
    if(ceiling!==null&&jumpOffset>ceiling-(nav.y-1.65)-1.75){jumpOffset=Math.max(0,ceiling-(nav.y-1.65)-1.75);jumpVelocity=Math.min(0,jumpVelocity)}
    if(jumpOffset===0)jumpVelocity=0;
   }
  }
  const mx=(nav.x+30.825)/62,mz=(nav.z+26)/52;$('dot').style.display=mx>=0&&mx<=1&&mz>=0&&mz<=1?'block':'none';$('dot').style.left=mx*100+'%';$('dot').style.top=mz*100+'%';
  walkingTime+=dt;const eyeY=nav.y+jumpOffset;walker.root.position.set(nav.x,nav.y+jumpOffset-1.65,nav.z);
  if(f||r)walker.root.rotation.y=yaw+Math.atan2(-r,f);walker.animate(walkingTime,!!(f||r));
  if($('figure').checked||driving.active){
   const targetY=eyeY-.35,horizontal=walkDistance*Math.cos(pitch);
   camera.position.set(nav.x+Math.sin(yaw)*horizontal,Math.max(nav.y-1.4,targetY-walkDistance*Math.sin(pitch)),nav.z+Math.cos(yaw)*horizontal);
   camera.lookAt(nav.x,targetY,nav.z);keepCoveredCamera(eyeY);
  }else{camera.position.set(nav.x,eyeY,nav.z);camera.rotation.set(pitch,yaw,0,'YXZ')}
  const insideHome=selected==='all'&&homeAt(nav.x,nav.z),indoors=!!insideHome||selected!=='all'||footprints[0].some(([a,b,c,d])=>nav.x>a&&nav.x<c&&nav.z>b&&nav.z<d);
  renderer.clippingPlanes=$('cutaway').checked?[new T.Plane(new T.Vector3(0,-1,0),2.55)]:indoors&&$('figure').checked?[new T.Plane(new T.Vector3(0,-1,0),(insideHome?homesLevel:selected==='all'?nav.y-1.65:levels[selected])+2.3)]:[];
 }else controls.update();
 updateShadows(dt,mode==='walk'?(driving.active||walker.root):null,mode==='walk'&&!driving.active&&(keys.w||keys.s||keys.a||keys.d)?walkingTime:0);
 renderQuality.render(scene,camera);
});
}
