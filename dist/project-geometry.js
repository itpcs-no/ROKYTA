// Coordinates traced from 01_1NP and 02_2NP NAVRHOVANY, scale 1:100.
import {courtWalkingHeight} from './court-layout.js';
import {sitePavedHeight,siteShoulderHeight} from './site-layout.js';
import {hillsideParking,parkingBlockAt,parkingFloorHeight,parkingCeilingHeight,cellarAt,cellarRows,westCellarAt,westCellars,levelledLawn} from './parking-layout.js';
import {homeWalkingHeight} from './homes-layout.js';
import {wellnessWalkingHeight} from './wellness-layout.js';
import {gardenBankHeight} from './garden-bank-layout.js';
import {caretakerApproach,sideApproach,gardenBlend,caretakerGardenHeight,westLawn,westLawnHeight} from './caretaker-access-layout.js';
export const garage={x0:-13.091288,x1:-2.341267,z0:15.503966,z1:23.828992,floor:2.78,doorZ0:17.403992,doorZ1:22.903974,doorHeight:3};
export const ramp={...caretakerApproach,angle:Math.atan((caretakerApproach.top-caretakerApproach.bottom)/(caretakerApproach.x1-caretakerApproach.x0))*180/Math.PI};
export function rampHeight(x){return ramp.top+(ramp.bottom-ramp.top)*Math.max(0,Math.min(1,(x-ramp.x0)/(ramp.x1-ramp.x0)))}
// Model coordination heights: upper levels inferred from the 2.950 m door openings
// plus lintel/slab allowance; only garage +2.780 is an explicit supplied elevation.
export const levels=[0,2.78,6.16,8.94];
// PDF-derived walls stop 0.23 m below the next finished floor. A thicker
// visible slab shared a coplanar facade strip with those wall extrusions.
export const slabThickness=.23;
// 3.NP of the long wing, extended over both end terraces to the full length of
// the floor below (end walls straight over the 2.NP end walls) and 0.5 m to the
// south (model -z); the plan data are stretched to match.
// Dom seniorov a MediRok (?v=dss|medirok): 3. NP zarovno s 2. NP po celej dĺžke aj na juhu (bez ústupu).
export const VARIANT=(typeof location!=='undefined'&&new URLSearchParams(location.search).get('v'))||'';
export const upperFloor=VARIANT
 ?{x0:-28.85,x1:28.85,z0:-22.98,source:{x0:-23.68,x1:23.73,z0:-20.87},stretch:{xNeg:5.17,xPos:5.12,z:2.11}}
 :{x0:-27.0,x1:27.0,z0:-21.18,z1:-11.41,source:{x0:-23.68,x1:23.73,z0:-20.87},stretch:{xNeg:4.17,xPos:4.12,z:2.11}}; // apartmány: 3. NP s terasami 1,8 m (juh, východ, západ) a severnou pavlačou
export const footprints=[
 [[-28.85,-22.98,28.85,-10.08],[-4.81,-10.65,4.91,-1.35],[-7.94,-1.42,10.89,16.01],[garage.x0,garage.z0,garage.x1,garage.z1]],
 [[-28.85,-22.98,28.85,-10.08],[-4.81,-10.65,4.91,-1.35],[-7.94,-1.42,10.89,16.01],[garage.x0,garage.z0,garage.x1,garage.z1]],
 [[upperFloor.x0,upperFloor.z0,upperFloor.x1,upperFloor.z1??-10.08],[-4.81,-10.65,4.91,-1.35],[-7.94,-1.42,10.89,16.01]],
 [[-4.82,-9.35,4.89,-.96]]
];
// The eastern flight fills the former gap up to the raised garden at x=15.5.
// Keep the western flight clear of the existing cellar entrances.
// The flight and path on the model -x side (user's east) are replaced by the
// private garden of apartment 2.09; only the flight on the +x side remains.
export const gardenStairs={flights:[{x0:11.45,x1:15.5}],z0:-7.745,z1:-2.8,bottom:.06,top:2.575,count:16};
// Garage access corridor: keep this volume free of raised pedestrian slabs.
export const access={x0:10.789956,x1:ramp.x1,z0:ramp.z1,z1:28,level:ramp.bottom,pathEnd:13.575};
export function accessHeight(x,z){const t=Math.max(0,Math.min(1,(z-access.z0)/(access.z1-access.z0)));return rampHeight(x)+(access.level-rampHeight(x))*t}
export const gardenPaths=[
 ...gardenStairs.flights.map(f=>({...f,z0:gardenStairs.z1,z1:access.pathEnd})),
];
// Private garden of 2.09 on the raised lawn beside the front block (model -x).
export const eastGarden={x0:-13.5,x1:-7.94,z0:-2.8,z1:garage.z0,level:2.55,hedgeX:-12.94};
// Close the exposed pocket beside the eastern downpipe. Both ends use the
// actual neighboring surface heights, so the paving joins without a ledge.
export const gardenCornerJoin={x0:footprints[0][2][2],x1:gardenStairs.flights[0].x1,z0:access.pathEnd,z1:ramp.z0};
export function gardenCornerJoinHeight(x,z){
 const p=gardenCornerJoin,t=Math.max(0,Math.min(1,(z-p.z0)/(p.z1-p.z0)));
 return gardenStairs.top+(rampHeight(x)-gardenStairs.top)*t;
}
// The long gap between the west lawn and its supported path starts behind
// the cellar back wall. The fill must not occupy any of the storage rooms.
export const gardenInfill={x0:-13.5,x1:-11.35,z0:1.5,z1:12.025,lawn:2.55,path:gardenStairs.top};
export function gardenInfillHeight(x,z){
 const r=gardenInfill;
 if(x<r.x0-1e-8||x>r.x1+1e-8||z<r.z0-1e-8||z>r.z1+1e-8)return null;
 return r.lawn+(r.path-r.lawn)*Math.max(0,Math.min(1,(x-r.x0)/(r.x1-r.x0)));
}
// Shared footprints keep paving, its turf cutouts and road shoulders aligned.
export const gardenPavedAreas=[...gardenPaths,gardenCornerJoin,
 {x0:-32.5,x1:-13.5,z0:20.4,z1:24.4},sideApproach,
 ...[[-32.5,-13.5],[15.5,34.5]].map(([x0,x1])=>({x0,x1,z0:12.05,z1:13.55})),
 ...[-24,26].map(x=>({x0:x-2.25,x1:x+2.25,z0:13,z1:17}))
];
export function gardenStairHeight(z){
 const s=gardenStairs,step=Math.max(0,Math.min(s.count,Math.floor((z-s.z0)/(s.z1-s.z0)*s.count)+1));
 return s.bottom+step*(s.top-s.bottom)/s.count;
}
export function exteriorHeight(x,z,referenceHeight){
 let y=.05;
 const shoulder=siteShoulderHeight(x,z,ramp.bottom);if(shoulder!==null)y=shoulder;
 if(z>-2.5&&z<23.5&&((x>-32.5&&x<-13.5)||(x>15.5&&x<34.5)))y=2.58;
 // Former lower lawn, levelled over the cellar extension.
 if(x>=levelledLawn.x0&&x<=levelledLawn.x1&&z>=levelledLawn.z0&&z<=levelledLawn.z1)y=levelledLawn.level;
 if(x>=westCellars.x0&&x<=westCellars.x1+.1&&z>=westCellars.approachFront&&z<westCellars.z0)y=westCellars.floor;
 if(z>=ramp.z0&&z<=ramp.z1&&x>=garage.x1&&x<=ramp.x1)y=rampHeight(x);
 if(z>=garage.z0&&z<=garage.z1&&x>=garage.x0&&x<garage.x1)y=garage.floor;
 if(x>=access.x0&&x<=access.x1&&z>=access.z0&&z<=access.z1)y=accessHeight(x,z);
 if(x>=sideApproach.x0&&x<=sideApproach.x1&&z>=gardenBlend.z0&&z<=sideApproach.z1)y=caretakerGardenHeight(z);
 if(x>westLawn.x0&&x<westLawn.x1&&z>=westLawn.z0&&z<westLawn.z1)y=westLawnHeight(z);
 for(const c of cellarRows)if(x>=c.x0&&x<=c.x1&&z>=c.approachFront&&z<=c.front)y=c.floor;
 const sportsHeight=courtWalkingHeight(x,z,ramp.bottom);if(sportsHeight!==null)y=sportsHeight;
 const road=sitePavedHeight(x,z,ramp.bottom);if(road!==null)y=road;
 const bank=gardenBankHeight(x,z,ramp.bottom);if(bank!==null)y=bank;
 // Stairs sit above the lower walkway: its broad footprint must not reset
 // the first treads to ground level and make the walker sink through them.
 if(z>=gardenStairs.z0&&z<gardenStairs.z1&&gardenStairs.flights.some(f=>x>=f.x0&&x<=f.x1))y=gardenStairHeight(z);
 if(gardenPaths.some(p=>x>=p.x0&&x<=p.x1&&z>=p.z0&&z<=p.z1))y=gardenStairs.top;
 const join=gardenCornerJoin;if(x>=join.x0&&x<=join.x1&&z>=join.z0&&z<=join.z1)y=gardenCornerJoinHeight(x,z);
 const infill=gardenInfillHeight(x,z);if(infill!==null)y=infill;
 if(x>=eastGarden.x0&&x<=eastGarden.x1&&z>=eastGarden.z0&&z<=eastGarden.z1)y=eastGarden.level;
 // Distinguish the ground floor from the grass roof at the same x/z position.
 if(parkingBlockAt(x,z)&&(referenceHeight===undefined||referenceHeight<parkingCeilingHeight(x,z,ramp.bottom)+.1))y=parkingFloorHeight(x,z,ramp.bottom);
 const cellar=cellarAt(x,z);if(cellar)y=referenceHeight!==undefined&&referenceHeight>cellar.ceiling+.05?cellar.roofLevel:cellar.floor;
 const westCellar=westCellarAt(x,z);if(westCellar)y=referenceHeight!==undefined&&referenceHeight>westCellar.ceiling+.05?westCellar.roofLevel:westCellar.floor;
 const housing=homeWalkingHeight(x,z,ramp.bottom);if(housing!==null)y=housing;
 const wellness=wellnessWalkingHeight(x,z);if(wellness!==null)y=wellness;
 // Preserve the connected 2.NP floor when entering the main wing from the
 // caretaker dwelling; the exterior default alone refers to the ground floor.
 if(referenceHeight!==undefined&&Math.abs(referenceHeight-levels[1])<.2&&footprints[1].some(([a,b,c,d])=>x>a&&x<c&&z>b&&z<d))y=levels[1];
 return y;
}
