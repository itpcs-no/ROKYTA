// Zapíše dist/assets/apartments.json z novej dispozície (apartment-plan.js).
import fs from 'fs';
globalThis.location={search:''};
const D='/home/claude/rokyta/dist/';
const {apartmentPlan}=await import(D+'apartment-plan.js');
const old=JSON.parse(fs.readFileSync('/home/claude/apartments.json.orig','utf8'));
const plan=apartmentPlan();
const g={x0:-30.825,z0:-26,cell:.2,cols:310,rows:260};const n=g.cols*g.rows;
const unpack=runs=>{const o=new Uint8Array(n);let k=0;for(let i=0;i<runs.length;i+=2){o.fill(runs[i],k,k+runs[i+1]);k+=runs[i+1]}return o};
const pack=a=>{const r=[];let v=a[0],c=0;for(const x of a){if(x===v)c++;else{r.push(v,c);v=x;c=1}}r.push(v,c);return r};
const oldGrid=old.grid.floors.map(unpack);
const grids=[0,1,2].map(()=>new Uint8Array(n));
const palette=['#c57c39','#5f8f6b','#4f7fa8','#b0596b','#8a6fb0','#3f9a99','#c49a2c','#7a8a3a','#a5642a','#6d7f99','#b4734c','#4c8f80'];
const apartments=[];const entrances=[];
const keep=[['1.02','1.01'],['1.07','1.02'],['S','S'],['K','K']];
const keptOld=keep.map(([o,nw])=>({o:old.apartments.findIndex(a=>a.code===o),nw}));
function addCells(f,idx,rects){for(const [x0,z0,x1,z1] of rects){const c0=Math.max(0,Math.round((x0-g.x0)/g.cell)),c1=Math.min(g.cols,Math.round((x1-g.x0)/g.cell)),r0=Math.max(0,Math.round((z0-g.z0)/g.cell)),r1=Math.min(g.rows,Math.round((z1-g.z0)/g.cell));for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++)grids[f][r*g.cols+c]=idx}}
const all=[];
for(const k of keptOld){const a=old.apartments[k.o];all.push({kept:true,src:k.o,a:{...a,code:k.nw,name:a.kind==='apartment'?'Apartmán '+k.nw:a.name}})}
for(const u of plan.units)all.push({u});
all.sort((p,q)=>{const a=p.a||{code:p.u.code,floor:p.u.f},b=q.a||{code:q.u.code,floor:q.u.f};const ka=(a.floor??a.f)*1000,kb=(b.floor??b.f)*1000;const sa=/^[SK]$/.test(a.code)?1:0,sb=/^[SK]$/.test(b.code)?1:0;return sa-sb||a.code.localeCompare(b.code,'sk',{numeric:true})});
all.forEach((it,i)=>{const idx=i+1;
 if(it.kept){const a=it.a,f=a.floor;const og=oldGrid[f];for(let j=0;j<n;j++)if(og[j]===it.src+1)grids[f][j]=idx;apartments.push(a);
  for(const e of old.entrances.filter(e=>e.code===old.apartments[it.src].code))entrances.push({...e,code:a.code});return}
 const u=it.u,xs=u.rects.flatMap(r=>[r[0],r[2]]),zs=u.rects.flatMap(r=>[r[1],r[3]]);
 const bbox=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)].map(v=>+v.toFixed(2));
 addCells(u.f,idx,u.rects);
 const big=u.rects.reduce((m,r)=>(r[2]-r[0])*(r[3]-r[1])>(m[2]-m[0])*(m[3]-m[1])?r:m,u.rects[0]);
 apartments.push({code:u.code,name:'Apartmán '+u.code,floor:u.f,kind:'apartment',type:u.type,area:+u.area.toFixed(1),width:+(bbox[2]-bbox[0]).toFixed(2),depth:+(bbox[3]-bbox[1]).toFixed(2),bbox,
  rooms:u.rooms.map(r=>({name:r.name,area:+r.area.toFixed(1)})).sort((a,b)=>b.area-a.area),color:palette[i%palette.length],gross:+(u.area*1.1).toFixed(1),label:[+((big[0]+big[2])/2).toFixed(2),+((big[1]+big[3])/2).toFixed(2)],entrances:1});
});
for(const [f,fl] of plan.floors.entries())for(const d of fl.doors)if(d.entrance)entrances.push({floor:f,code:d.entrance,hinge:d.hinge.map(v=>+v.toFixed(5)),closed:d.closed.map(v=>+v.toFixed(5))});
const apts=apartments.filter(a=>a.kind==='apartment');const by={};for(const f of [0,1,2]){const l=apts.filter(a=>a.floor===f);by[f]={count:l.length,area:+l.reduce((s,a)=>s+a.area,0).toFixed(1)}}
const summary={apartments:apts.length,apartmentArea:+apts.reduce((s,a)=>s+a.area,0).toFixed(1),apartmentGross:+apts.reduce((s,a)=>s+a.gross,0).toFixed(1),
 caretakerArea:apartments.find(a=>a.code==='S').area,officeArea:apartments.find(a=>a.code==='K').area,byFloor:by};
fs.writeFileSync(D+'assets/apartments.json',JSON.stringify({entrances,grid:{...g,floors:grids.map(pack)},apartments,summary}));
// prehľad pre rozpočet
// terasy a balkóny podľa obvodu bytu
const L=(await import(D+'apartment-plan.js')).L;
const terr={};const addT=(c,v)=>terr[c]=(terr[c]||0)+v;
const ov=(a0,a1,b0,b1)=>Math.max(0,Math.min(a1,b1)-Math.max(a0,b0));
plan.floors.forEach((fl,f)=>{for(const r of fl.rooms){if(!r.code)continue;
 if(f<2&&Math.abs(r.z0-L.S)<1e-3)addT(r.code,(r.x1-r.x0)*1.8);
 if(f===2&&Math.abs(r.z0-L.US)<1e-3)addT(r.code,(r.x1-r.x0)*1.8);
 if(f===2&&Math.abs(r.x0-L.UX0)<1e-3)addT(r.code,(r.z1-r.z0)*1.85+(Math.abs(r.z0-L.US)<1e-3?1.85*1.8:0));
 if(f===2&&Math.abs(r.x1-L.UX1)<1e-3)addT(r.code,(r.z1-r.z0)*1.85+(Math.abs(r.z0-L.US)<1e-3?1.85*1.8:0));
 if(f>0&&Math.abs(r.x0-L.GX0)<1e-3)addT(r.code,(r.z1-r.z0)*1.4);
 if(f>0&&Math.abs(r.x1-L.GX1)<1e-3)addT(r.code,(ov(r.z0,r.z1,3,6)+ov(r.z0,r.z1,9.4,12.4))*1.1);
}});
const common=plan.common.map(c=>({...c,area:+c.area.toFixed(1)}));
fs.writeFileSync('/home/claude/plan-summary.json',JSON.stringify({units:apts.map(a=>({code:a.code,floor:a.floor,type:a.type,area:a.area,terrace:+(terr[a.code]||0).toFixed(1),rooms:a.rooms})),common,summary},null,1));
console.log(JSON.stringify(summary));
for(const a of apts)console.log(a.code,a.floor,a.type,a.area,a.rooms.map(r=>r.name+' '+r.area).join(', '));
console.log('common',common.reduce((s,c)=>s+c.area,0).toFixed(1),common.map(c=>c.f+':'+c.name+' '+c.area).join(' | '));
