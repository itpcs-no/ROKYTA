// Nová dispozícia apartmánov (zadanie 7. 12. 2026): všetky byty prekreslené na skutočné
// obvodové múry z pôvodných výkresov, žiadny byt nad 200 m², spoločné chodby len v šírke
// potrebnej pre únikovú cestu (≈ 1,25 m), 3. NP s terasami 1,8 m na juhu, východe a západe.
// Modul je bez Three.js: rovnaký výpočet používa aplikácia aj skript, ktorý zapisuje
// assets/apartments.json (plochy, mapka bytov).
import {garage} from './project-geometry.js';

// --- osové čiary múrov (m) -----------------------------------------------------
export const L={
 S:-21.72, NE:-10.93, NW:-12.30, XE:-28.56, XW:28.62,          // krídlo 1. a 2. NP
 COR:-12.55,                                                   // južná stena chodby 2. NP
 CX0:-4.81, CX1:4.91, GZ0:-1.18,                               // schodiskový spoj
 GX0:-7.72, GX1:10.655, GZ1:15.69,                             // zadné krídlo (pri bývalej garáži)
 UX0:-26.81, UX1:26.81, US:-20.99, UN:-11.60                   // 3. NP s terasami
};
const THICK=[ // hrúbky obvodových múrov podľa osi
 ['x',L.S,.5],['x',L.NE,.5],['x',L.NW,.38],['z',L.XE,.53],['z',L.XW,.4],['z',L.CX0,.3],['z',L.CX1,.3],
 ['z',L.GX0,.38],['z',L.GX1,.37],['x',L.GZ0,.38],['x',L.GZ1,.38],['z',L.UX0,.38],['z',L.UX1,.38],['x',L.US,.38],['x',L.UN,.38],['x',-10.65,.3],['z',-4.6,.39]];
const extThickness=(axis,fixed)=>THICK.find(([a,f])=>a===axis&&Math.abs(f-fixed)<.005)?.[2]??.38;
const eq=(a,b)=>Math.abs(a-b)<1e-3;

// Zóny, v ktorých sa pôvodné steny, okná, dvere a nábytok nahrádzajú novou dispozíciou.
export const ZONES=[
 [{x0:-4.79,x1:29.2,z0:-22.3,z1:-10.6},{x0:-4.97,x1:5.07,z0:-12.4,z1:-.98}],
 [{x0:-29.2,x1:29.2,z0:-22.3,z1:-10.6},{x0:-4.97,x1:5.07,z0:-10.8,z1:-.98},{x0:-8.0,x1:10.95,z0:-1.45,z1:15.88}],
 [{x0:-29.2,x1:29.2,z0:-23.4,z1:-10.6},{x0:-4.97,x1:5.07,z0:-10.8,z1:-.98},{x0:-8.0,x1:10.95,z0:-1.45,z1:15.88}]
];

const KIND_LABEL={liv:'Obývačka s kuchyňou',bed:'Spálňa',room:'Izba',nook:'Spací kút',bath:'Kúpeľňa',hall:'Predsieň',store:'Šatník'};
const HABITABLE={liv:1,bed:1,room:1,nook:.5};

class Floor{
 constructor(f){this.f=f;this.rooms=[];this.doors=[];this.opens=[];this.ext=[];this.balc=[];this.noWin=[]}
 room(u,n,k,x0,z0,x1,z1){const r={u,n,k,x0:Math.min(x0,x1),x1:Math.max(x0,x1),z0:Math.min(z0,z1),z1:Math.max(z0,z1),f:this.f,id:this.rooms.length};this.rooms.push(r);return r}
 door(a,b,o={}){this.doors.push({a,b,...o})}
 open(a,b){this.opens.push([a,b])}
 extDoor(r,edge,o={}){this.ext.push({r,edge,...o})}
}

// --- dispozícia ---------------------------------------------------------------
// m(a,b,flip): miestne súradnice od jedného čela bytu (u od a, alebo od b pri zrkadlení)
const M=(a,b,flip)=>u=>flip?b-u:a+u;
const W=(a,b)=>b-a;

function westFlat(P,code,a,b,flip,north){ // priechodný byt 7,9 m so vstupom zo severu (1. NP z dvora, 2. NP z pavlače)
 const x=M(a,b,flip),w=W(a,b),S=L.S;
 const liv=P.room(code,'Obývačka s kuchyňou','liv',x(0),S,x(4.6),-16.0);
 const bed=P.room(code,'Spálňa','bed',x(4.6),S,x(w),-17.0);
 const bath=P.room(code,'Kúpeľňa','bath',x(4.6),-17.0,x(w),-14.6);
 const izba=P.room(code,'Izba','room',x(0),-16.0,x(3.4),north);
 const ch=P.room(code,'Chodba','hall',x(3.4),-16.0,x(4.6),-14.6);
 const hall=P.room(code,'Predsieň','hall',x(3.4),-14.6,x(w),north);
 P.open(ch,hall);P.door(ch,liv,{w:.9});P.door(ch,bath);P.door(hall,izba);P.door(liv,bed,{at:'far'});
 P.extDoor(hall,'z1',{w:1.0,entrance:code});
}
function southFlat(P,code,a,b,flip,cor){ // byt na juh, vstup zo severnej chodby 2. NP
 const x=M(a,b,flip),w=W(a,b),S=L.S;
 const liv=P.room(code,'Obývačka s kuchyňou','liv',x(0),S,x(4.8),-15.6);
 const bed=P.room(code,'Spálňa','bed',x(4.8),S,x(w),-16.4);
 const bath=P.room(code,'Kúpeľňa','bath',x(0),-15.6,x(2.6),L.COR);
 const hall=P.room(code,'Predsieň','hall',x(2.6),-15.6,x(4.8),L.COR);
 const st=P.room(code,'Šatník a práčovňa','store',x(4.8),-16.4,x(w),L.COR);
 P.door(cor,hall,{w:1.0,entrance:code});P.door(hall,liv,{w:.9});P.door(hall,bath);P.door(hall,st);P.door(liv,bed,{at:'far'});
}
function terraceFlat(P,code,a,b,flip){ // 3. NP: južná terasa, vstup zo severnej pavlače
 const x=M(a,b,flip),w=W(a,b),S=L.US,N=L.UN;
 const liv=P.room(code,'Obývačka s kuchyňou','liv',x(0),S,x(5.0),-14.6);
 const bed=P.room(code,'Spálňa','bed',x(5.0),S,x(w),-15.8);
 const izba=P.room(code,'Izba','room',x(0),-14.6,x(3.6),N);
 const hall=P.room(code,'Predsieň','hall',x(3.6),-14.6,x(5.0),N);
 const bath=P.room(code,'Kúpeľňa','bath',x(5.0),-15.8,x(w),-13.6);
 const wc=P.room(code,'WC a šatník','store',x(5.0),-13.6,x(w),N);
 P.door(hall,liv,{w:.9});P.door(hall,izba);P.door(hall,wc);P.door(hall,bath,{w:.7});P.door(liv,bed,{at:'far'});
 P.extDoor(hall,'z1',{w:1.0,entrance:code});
}
function studio(P,code,z0){ // štúdio v schodiskovom spoji (okná na západ)
 const kup=P.room(code,'Kúpeľňa','bath',.7,z0,2.6,z0+2.6);
 const hall=P.room(code,'Predsieň','hall',.7,z0+2.6,2.6,-6.0);
 const nook=P.room(code,'Spací kút','nook',2.6,z0,L.CX1,-6.0);
 const liv=P.room(code,'Obytná izba s kuchyňou','liv',.7,-6.0,L.CX1,L.GZ0);
 P.door(hall,liv,{w:.9});P.door(hall,kup);P.door(hall,nook);
 return hall;
}
function core(P,z0,lobbyExt){ // schodisko, výťah, hala
 const C=null;
 const l2=P.room(C,'Hala pred schodiskom','lobby',L.CX0,z0,-1.85,-9.4);
 const st=P.room(C,'Schodisko','stair',L.CX0,-9.4,-1.85,-3.1);
 P.room(C,'Výťah','lift',L.CX0,-3.1,-2.75,L.GZ0);
 const lob=P.room(C,'Spoločná hala','lobby',-1.85,z0,.7,L.GZ0);
 const l3=P.room(C,'Hala pri výťahu','lobby',-2.75,-3.1,-1.85,L.GZ0);
 P.open(l2,lob);P.open(l3,lob);P.door(lob,st,{w:1.0,at:'m'});
 return {l2,lob,st};
}
function gardenWing(P,p){ // zadné krídlo: chodba a štyri byty
 const C=null,c=P.room(C,'Chodba zadného krídla','cor',-.7,L.GZ0,.7,8.2);
 const X0=L.GX0,X1=L.GX1,Z0=L.GZ0,Z1=L.GZ1;
 {const u=p+'E',liv=P.room(u,'Obývačka s kuchyňou','liv',X0,Z0,-2.8,4.2),bed=P.room(u,'Spálňa','bed',X0,4.2,-3.6,8.2),
   hall=P.room(u,'Predsieň','hall',-2.8,.8,-.7,4.2),wc=P.room(u,'WC a komora','store',-2.8,Z0,-.7,.8),
   bath=P.room(u,'Kúpeľňa','bath',-3.6,4.2,-.7,6.4),st=P.room(u,'Šatník','store',-3.6,6.4,-.7,8.2);
  P.door(c,hall,{w:1.0,entrance:u});P.door(hall,liv,{w:.9});P.door(hall,bath);P.door(hall,wc);P.door(liv,bed,{at:'far'});P.door(bed,st)}
 {const u=p+'W',liv=P.room(u,'Obývačka s kuchyňou','liv',3.4,Z0,7.6,3.4),izba=P.room(u,'Izba','room',7.6,Z0,X1,3.4),
   bed=P.room(u,'Spálňa','bed',6.4,3.4,X1,7.0),hall=P.room(u,'Predsieň','hall',.7,1.6,3.4,4.4),
   kom=P.room(u,'Komora a práčovňa','store',.7,Z0,3.4,1.6),bath=P.room(u,'Kúpeľňa','bath',.7,4.4,3.4,7.0),st=P.room(u,'Šatník','store',3.4,3.4,6.4,7.0);
  P.door(c,hall,{w:1.0,entrance:u});P.door(hall,liv,{w:.9});P.door(hall,kom);P.door(hall,bath);P.door(hall,st);P.door(liv,izba);P.door(liv,bed)}
 {const u=p+'NW',liv=P.room(u,'Obývačka s kuchyňou','liv',4.6,11.0,X1,Z1),izba=P.room(u,'Izba','room',6.6,7.0,X1,11.0),
   bed=P.room(u,'Spálňa','bed',.7,12.6,4.6,Z1),hall=P.room(u,'Predsieň','hall',.7,7.0,4.6,10.2),
   bath=P.room(u,'Kúpeľňa','bath',.7,10.2,3.0,12.6),st=P.room(u,'Šatník','store',3.0,10.2,4.6,12.6),ch=P.room(u,'Chodba','hall',4.6,7.0,6.6,11.0);
  P.door(c,hall,{w:1.0,entrance:u});P.open(hall,ch);P.door(ch,liv,{w:.9});P.door(ch,izba);P.door(hall,bath);P.door(hall,st);P.door(liv,bed)}
 {const u=p+'NE',liv=P.room(u,'Obývačka s kuchyňou','liv',X0,8.2,-3.0,12.2),bed=P.room(u,'Spálňa','bed',X0,12.2,-3.0,Z1),
   hall=P.room(u,'Predsieň','hall',-3.0,8.2,.7,11.2),bath=P.room(u,'Kúpeľňa','bath',-3.0,11.2,.7,13.2),pr=P.room(u,'Pracovňa','room',-3.0,13.2,.7,Z1);
  P.door(c,hall,{w:1.0,entrance:u});P.door(hall,liv,{w:.9});P.door(hall,bath);P.door(liv,bed);P.door(bed,pr)}
 return c;
}

export const CODES={ // poradie a čísla bytov
 0:{mid:'1.03',W:['1.04','1.05','1.06'],studio:'1.07'},
 1:{end:'2.01',S:['2.02','2.03','2.04'],W:['2.05','2.06','2.07'],studio:'2.08',garden:{E:'2.09',W:'2.10',NE:'2.11',NW:'2.12'}},
 2:{T:['3.01','3.02','3.03','3.04','3.05','3.06'],studio:'3.07',garden:{E:'3.08',W:'3.09',NE:'3.10',NW:'3.11'}}
};

function floor0(){
 const P=new Floor(0),K=CODES[0];
 const {l2,lob}=core(P,L.NW,true);
 P.extDoor(l2,'x0',{w:1.4,at:'m',name:'Vstup A z dvora'});
 // 1.03 v strede krídla (bývalá hala penziónu)
 {const u=K.mid,S=L.S,N=L.NW,liv=P.room(u,'Obývačka s kuchyňou','liv',-4.6,S,.6,-15.2),bed=P.room(u,'Spálňa','bed',.6,S,L.CX1,-17.6),
   bath=P.room(u,'Kúpeľňa','bath',.6,-17.6,L.CX1,-15.2),kom=P.room(u,'Komora a práčovňa','store',-4.6,-15.2,-1.2,N),
   hall=P.room(u,'Predsieň','hall',-1.2,-15.2,.6,N),ch=P.room(u,'Chodba a šatník','hall',.6,-15.2,L.CX1,N);
  P.door(lob,hall,{w:1.0,entrance:u});P.door(hall,liv,{w:.9});P.door(hall,kom);P.door(hall,ch);P.door(ch,bath);P.door(liv,bed,{at:'far'})}
 const b=[L.CX1,12.81,20.71,L.XW];K.W.forEach((c,i)=>westFlat(P,c,b[i],b[i+1],i%2===1,L.NW));
 const sh=studio(P,K.studio,L.NW);P.door(lob,sh,{w:1.0,entrance:K.studio});
 P.balc.push(['x',L.S,-30,30]);
 return P;
}
function floor1(){
 const P=new Floor(1),K=CODES[1],C=null;
 const cor=P.room(C,'Chodba','cor',-21.0,L.COR,.7,L.NE);
 const vest=P.room(C,'Vstup na pavlač','cor',.7,L.COR,L.CX1,L.NE);
 P.open(cor,vest);P.extDoor(vest,'x1',{w:1.0,name:'Pavlač 2. NP'});
 const {l2,lob}=core(P,L.NE);P.open(cor,l2);P.open(cor,lob);
 // 2.01 na východnom čele
 {const u=K.end,liv=P.room(u,'Obývačka s kuchyňou','liv',L.XE,L.S,-21.0,-16.4),bed=P.room(u,'Spálňa','bed',L.XE,-16.4,-24.6,L.NE),
   ch=P.room(u,'Chodba','hall',-24.6,-16.4,-23.4,-13.6),bath=P.room(u,'Kúpeľňa','bath',-23.4,-16.4,-21.0,-13.6),hall=P.room(u,'Predsieň','hall',-24.6,-13.6,-21.0,L.NE);
  P.open(ch,hall);P.door(cor,hall,{w:1.0,entrance:u});P.door(ch,liv,{w:.9});P.door(ch,bed);P.door(hall,bath)}
 const s=[-21.0,-12.36,-3.72,L.CX1];K.S.forEach((c,i)=>southFlat(P,c,s[i],s[i+1],i%2===1,i===2?cor:cor));
 const b=[L.CX1,12.81,20.71,L.XW];K.W.forEach((c,i)=>westFlat(P,c,b[i],b[i+1],i%2===1,L.NW));
 const sh=studio(P,K.studio,L.NE);P.door(lob,sh,{w:1.0,entrance:K.studio});
 const gc=gardenWing(P,'G1');P.open(lob,gc);
 P.balc.push(['x',L.S,-30,30],['z',L.GX0,-2,16],['z',L.GX1,3.0,6.0],['z',L.GX1,9.4,12.4]);
 return P;
}
function floor2(){
 const P=new Floor(2),K=CODES[2];
 const {l2,lob}=core(P,-10.65);P.extDoor(lob,'z0',{w:1.2,name:'Pavlač 3. NP'});
 const t=[L.UX0,-17.87,-8.94,0,8.94,17.87,L.UX1];
 K.T.forEach((c,i)=>terraceFlat(P,c,t[i],t[i+1],i%2===1));
 const sh=studio(P,K.studio,-10.65);P.door(lob,sh,{w:1.0,entrance:K.studio});
 const gc=gardenWing(P,'G2');P.open(lob,gc);
 P.balc.push(['x',L.US,-30,30],['z',L.UX0,-30,0],['z',L.UX1,-30,0],['z',L.GX0,-2,16],['z',L.GX1,3.0,6.0],['z',L.GX1,9.4,12.4]);
 return P;
}
// okraje, za ktorými je iná (zachovaná) časť budovy: múr bez okien
const NOWIN=[
 [0,'z',-4.6,-30,30],[0,'x',L.GZ0,-6,6],[1,'x',L.GZ0,-6,6],[2,'x',L.GZ0,-6,6],
 [1,'x',L.GZ1,-8,garage.x1],[2,'x',L.GZ1,-8,garage.x1],
 [0,'x',L.NW,-4.8,L.CX1],[1,'x',L.NE,-4.8,L.CX1],[1,'x',L.COR,L.CX1-.01,L.CX1+.01]
];

// --- generátor stien, dverí, okien a nábytku ---------------------------------------
const rectP=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
const F=(type,x0,z0,x1,z1,side='n')=>({type,x0,z0,x1,z1,side});
function edgesOf(r){return [['x',r.z0,r.x0,r.x1,1,'z0'],['x',r.z1,r.x0,r.x1,-1,'z1'],['z',r.x0,r.z0,r.z1,1,'x0'],['z',r.x1,r.z0,r.z1,-1,'x1']]}

function build(P){
 const f=P.f,opens=new Set(P.opens.map(([a,b])=>[a.id,b.id].sort().join('-')));
 const lines=new Map();
 for(const r of P.rooms)for(const [axis,fixed,a,b,dir,edge] of edgesOf(r)){
  const key=axis+':'+fixed.toFixed(3);if(!lines.has(key))lines.set(key,{axis,fixed,items:[]});lines.get(key).items.push({a,b,dir,r,edge});
 }
 const segs=[];
 for(const line of lines.values()){
  const pts=[...new Set(line.items.flatMap(i=>[+i.a.toFixed(4),+i.b.toFixed(4)]))].sort((p,q)=>p-q);
  for(let i=0;i<pts.length-1;i++){const p=pts[i],q=pts[i+1],m=(p+q)/2;if(q-p<1e-4)continue;
   const plus=line.items.find(it=>it.dir===1&&it.a<m&&it.b>m)?.r||null,minus=line.items.find(it=>it.dir===-1&&it.a<m&&it.b>m)?.r||null;
   if(!plus&&!minus)continue;
   const ext=!plus||!minus;let t;
   if(ext)t=extThickness(line.axis,line.fixed);
   else if(opens.has([plus.id,minus.id].sort().join('-')))t=0;
   else if(plus.u&&plus.u===minus.u)t=.1;
   else if(!plus.u&&!minus.u)t=.15;
   else t=.25;
   const noWin=ext&&NOWIN.some(([ff,ax,fx,a,b])=>ff===f&&ax===line.axis&&eq(fx,line.fixed)&&m>a&&m<b);
   if(ext&&noWin)t=Math.max(t,line.axis==='z'&&eq(line.fixed,-4.6)?.39:t);
   segs.push({axis:line.axis,fixed:line.fixed,p,q,t,plus,minus,ext,noWin,gaps:[]});
  }
 }
 // čisté rozmery miestností (polovica hrúbky múru na každej strane)
 const half=(r,edge)=>{const [axis,fixed,a,b]=edgesOf(r).find(e=>e[5]===edge);let t=0;for(const s of segs)if(s.axis===axis&&eq(s.fixed,fixed)&&s.q>a+1e-3&&s.p<b-1e-3&&(s.plus===r||s.minus===r))t=Math.max(t,s.t);return t/2};
 for(const r of P.rooms){r.net={x0:r.x0+half(r,'x0'),x1:r.x1-half(r,'x1'),z0:r.z0+half(r,'z0'),z1:r.z1-half(r,'z1')};r.area=(r.net.x1-r.net.x0)*(r.net.z1-r.net.z0)}
 const doors=[],windows=[],keepOut=[];
 function place(list,len,at){ // list: intervaly [p,q]; vráti začiatok otvoru
  list=[...list].sort((u,v)=>(v[1]-v[0])-(u[1]-u[0]));const [p,q]=list[0];
  if(q-p<len+.1)return null;
  if(at==='a')return p+.12;if(at==='b'||at==='far')return q-.12-len;
  if(typeof at==='number')return Math.min(q-.12-len,Math.max(p+.12,p+at));
  return (p+q)/2-len/2;
 }
 const runs=(filter)=>{const out=[];for(const s of segs.filter(filter).sort((u,v)=>u.p-v.p)){const last=out[out.length-1];if(last&&last.s.axis===s.axis&&eq(last.s.fixed,s.fixed)&&eq(last.q,s.p))last.q=s.q,last.list.push(s);else out.push({s,p:s.p,q:s.q,list:[s]})}return out};
 function cut(run,lo,hi){for(const s of run.list)if(hi>s.p&&lo<s.q)s.gaps.push([Math.max(lo,s.p),Math.min(hi,s.q)])}
 function addDoor(run,lo,w,into,name,entrance,h=2.05){
  const {axis,fixed}=run.s;cut(run,lo,lo+w);
  const d=axis==='x'?{hinge:[lo,fixed],closed:[lo+w,fixed],open:[lo,fixed+into*w]}:{hinge:[fixed,lo],closed:[fixed,lo+w],open:[fixed+into*w,lo]};
  Object.assign(d,{width:w,height:h,name});if(entrance)d.entrance=entrance;doors.push(d);
  for(const sg of [1,-1]){const a=lo,b=lo+w,c=fixed,e=fixed+sg*Math.max(w,.9);keepOut.push(axis==='x'?{x0:a-.1,x1:b+.1,z0:Math.min(c,e),z1:Math.max(c,e)}:{x0:Math.min(c,e),x1:Math.max(c,e),z0:a-.1,z1:b+.1})}
  return d;
 }
 const label=r=>r.u?`Apartmán ${r.u} · ${r.n.toLowerCase()}`:r.n;
 for(const d of P.doors){
  const rs=runs(s=>(s.plus===d.a&&s.minus===d.b)||(s.plus===d.b&&s.minus===d.a));if(!rs.length){console.warn('Dvere bez spoločnej steny',d.a.n,d.b.n,d.a.u);continue}
  const run=rs.sort((u,v)=>(v.q-v.p)-(u.q-u.p))[0],w=d.w||.8,lo=place([[run.p,run.q]],w,d.at);if(lo===null){console.warn('Málo miesta na dvere',d.a.n,d.b.n);continue}
  const into=run.list[0].plus===d.b?1:-1;
  addDoor(run,lo,w,into,d.entrance?`Apartmán ${d.entrance} · vstup`:label(d.b.u?d.b:d.a),d.entrance);
 }
 for(const e of P.ext){
  const [axis,fixed]=edgesOf(e.r).find(x=>x[5]===e.edge);
  const rs=runs(s=>s.ext&&s.axis===axis&&eq(s.fixed,fixed)&&(s.plus===e.r||s.minus===e.r));if(!rs.length){console.warn('Bez obvodovej steny',e.r.n);continue}
  const run=rs.sort((u,v)=>(v.q-v.p)-(u.q-u.p))[0],w=e.w||1.0,lo=place([[run.p,run.q]],w,e.at||'m');if(lo===null)continue;
  const into=run.list[0].plus===e.r?1:-1;
  addDoor(run,lo,w,into,e.entrance?`Apartmán ${e.entrance} · vstup`:e.name||label(e.r),e.entrance,2.2);
 }
 // okná
 const WIN={liv:[2.4,.1,2.15],bed:[1.6,.9,1.4],room:[1.4,.9,1.4],nook:[1.2,.9,1.4],bath:[.8,1.45,.75],cor:[1.4,.9,1.4],lobby:[1.4,.9,1.4],stair:[1.2,.9,1.6]};
 for(const r of P.rooms){const spec=WIN[r.k];if(!spec)continue;
  for(const run of runs(s=>s.ext&&!s.noWin&&(s.plus===r||s.minus===r))){
   const {axis,fixed}=run.s,t=run.s.t,balc=P.balc.some(([ax,fx,a,b])=>ax===axis&&eq(fx,fixed)&&run.q>a&&run.p<b);
   let [len,bottom,h]=spec;if(balc&&(r.k==='bed'||r.k==='room'||r.k==='nook'))[len,bottom,h]=[1.0,.1,2.15];if(!balc&&r.k==='liv')[bottom,h]=[.5,1.75];
   const used=run.list.flatMap(s=>s.gaps),free=[];let s0=run.p+.35;for(const [g0,g1] of used.sort((u,v)=>u[0]-v[0])){if(g0-.25>s0)free.push([s0,g0-.25]);s0=Math.max(s0,g1+.25)}if(run.q-.35>s0)free.push([s0,run.q-.35]);
   const fr=free.sort((u,v)=>(v[1]-v[0])-(u[1]-u[0]))[0];if(!fr)continue;const avail=fr[1]-fr[0];
   if(avail<.7)continue;len=Math.min(len,avail);
   const n=r.k==='liv'&&avail>6.2?2:r.k==='cor'?Math.max(1,Math.floor(avail/6)):1;
   for(let i=0;i<n;i++){const c=fr[0]+avail*(i+.5)/n;cut(run,c-len/2,c+len/2);
    windows.push(axis==='x'?[c-len/2,fixed-t/2,len,t,bottom,h]:[fixed-t/2,c-len/2,t,len,bottom,h]);
    r.front=r.front||{axis,fixed,inside:run.list[0].plus===r?1:-1};}
  }
 }
 // steny
 const walls=[];
 const perp=(axis,fixed,at)=>{let t=0;for(const s of segs)if(s.t>0&&s.axis!==axis&&eq(s.fixed,at)&&fixed>=s.p-1e-3&&fixed<=s.q+1e-3)t=Math.max(t,s.t);return t};
 const byLine=new Map();for(const s of segs){if(s.t<=0)continue;const k=s.axis+':'+s.fixed.toFixed(3)+':'+s.t;if(!byLine.has(k))byLine.set(k,[]);byLine.get(k).push(s)}
 for(const list of byLine.values()){list.sort((u,v)=>u.p-v.p);const merged=[];
  for(const s of list){const m=merged[merged.length-1];if(m&&eq(m.q,s.p)){m.q=s.q;m.gaps.push(...s.gaps)}else merged.push({...s,gaps:[...s.gaps]})}
  for(const m of merged){const p=m.p-perp(m.axis,m.fixed,m.p)/2,q=m.q+perp(m.axis,m.fixed,m.q)/2,t=m.t;let s0=p;
   for(const [g0,g1] of m.gaps.sort((u,v)=>u[0]-v[0])){if(g0-s0>.02)walls.push(m.axis==='x'?rectP(s0,m.fixed-t/2,g0,m.fixed+t/2):rectP(m.fixed-t/2,s0,m.fixed+t/2,g0));s0=Math.max(s0,g1)}
   if(q-s0>.02)walls.push(m.axis==='x'?rectP(s0,m.fixed-t/2,q,m.fixed+t/2):rectP(m.fixed-t/2,s0,m.fixed+t/2,q));
  }
 }
 const furniture=[];for(const r of P.rooms)furnish(r,furniture,keepOut);
 return {walls,doors,windows,furniture,rooms:P.rooms};
}

function furnish(r,out,keepOut){
 const n=r.net,w=n.x1-n.x0,d=n.z1-n.z0;if(w<1||d<1)return;
 const ok=b=>!keepOut.some(k=>b.x0<k.x1&&b.x1>k.x0&&b.z0<k.z1&&b.z1>k.z0);
 const push=(type,x0,z0,x1,z1,side)=>{const b={x0,z0,x1,z1};if(ok(b)){out.push(F(type,x0,z0,x1,z1,side));keepOut.push({x0:x0-.05,x1:x1+.05,z0:z0-.05,z1:z1+.05});return true}return false};
 // front: strana s oknom; miestne súradnice: a = pozdĺž frontu, b = hĺbka od frontu
 const fr=r.front||{axis:'x',fixed:n.z0,inside:1};
 const alongX=fr.axis==='x',fz=fr.inside;
 const A0=alongX?n.x0:n.z0,A1=alongX?n.x1:n.z1,len=A1-A0,depth=alongX?d:w;
 const B=(b)=>alongX?(fz>0?n.z0+b:n.z1-b):(fz>0?n.x0+b:n.x1-b);
 const box=(type,a0,b0,a1,b1,back)=>{ // back: 'front' | 'rear' | 'a0' | 'a1'
  const p0=B(b0),p1=B(b1);let x0,x1,z0,z1;if(alongX){x0=a0;x1=a1;z0=Math.min(p0,p1);z1=Math.max(p0,p1)}else{z0=a0;z1=a1;x0=Math.min(p0,p1);x1=Math.max(p0,p1)}
  const toFront=alongX?(fz>0?'n':'s'):(fz>0?'w':'e'),toRear=alongX?(fz>0?'s':'n'):(fz>0?'e':'w'),toA0=alongX?'w':'n',toA1=alongX?'e':'s';
  return push(type,x0,z0,x1,z1,{front:toFront,rear:toRear,a0:toA0,a1:toA1}[back]);
 };
 if(r.k==='liv'){
  const kl=Math.min(3.6,len-.8);
  if(!box('kitchen',A1-.15-kl,depth-.75,A1-.15,depth-.12,'rear'))box('kitchen',A0+.15,depth-.75,A0+.15+kl,depth-.12,'rear');
  const dz=Math.min(depth-1.9,depth*.55),dc=A0+len*.62;
  if(box('dining',dc-.6,dz-.45,dc+.6,dz+.45,'front'))for(const s of [-1,1])box('chair',dc+s*.85-.22,dz-.22,dc+s*.85+.22,dz+.22,s<0?'a0':'a1');
  const sc=A0+Math.min(1.4,len*.3)+.1;if(depth>3.6&&len>3)box('sofa',A0+.25,1.9,A0+.25+Math.min(2.1,len*.45),2.8,'rear')&&box('coffee',A0+.55,1.05,A0+1.55,1.6,'front');
 }else if(r.k==='bed'){
  const bw=len>=3.2?1.6:1.4,c=A0+len/2;box('bed',c-bw/2,depth-2.15,c+bw/2,depth-.12,'rear');
  if(depth>3.2)box('wardrobe',A0+.1,.5,A0+.7,Math.min(depth-2.4,2.9),'a0')||box('wardrobe',A1-.7,.5,A1-.1,Math.min(depth-2.4,2.9),'a1');
 }else if(r.k==='room'||r.k==='nook'){
  box('bed',A0+.12,depth-2.15,A0+1.07,depth-.12,'a0')||box('bed',A1-1.07,depth-2.15,A1-.12,depth-.12,'a1');
  if(r.k==='room'){box('desk',A1-1.35,.1,A1-.1,.75,'front')&&box('chair',A1-.95,.85,A1-.5,1.3,'front');box('wardrobe',A1-.7,1.6,A1-.1,Math.min(depth-.2,3.2),'a1')}
 }else if(r.k==='bath'){
  const big=Math.max(w,d)>=2.6&&Math.min(w,d)>=1.8;
  if(big&&w>=d)push('bath',n.x0+.05,n.z0+.05,n.x0+1.75,n.z0+.8,'n');else if(big)push('bath',n.x0+.05,n.z0+.05,n.x0+.8,n.z0+1.75,'w');
  else push('shower',n.x0+.05,n.z0+.05,n.x0+.95,n.z0+.95,'n');
  push('wc',n.x1-.7,n.z1-.68,n.x1-.25,n.z1-.05,'s')||push('wc',n.x1-.68,n.z0+.05,n.x1-.05,n.z0+.5,'e');
  push('vanity',n.x0+.05,n.z1-.5,n.x0+.75,n.z1-.05,'s')||push('vanity',n.x1-.5,n.z0+1.0,n.x1-.05,n.z0+1.7,'e');
 }else if(r.k==='hall'){
  if(w>=d)push('wardrobe',n.x0+.2,n.z1-.62,Math.min(n.x1-.2,n.x0+2.4),n.z1-.05,'s')||push('wardrobe',n.x0+.2,n.z0+.05,Math.min(n.x1-.2,n.x0+2.4),n.z0+.62,'n');
  else push('wardrobe',n.x1-.62,n.z0+.2,n.x1-.05,Math.min(n.z1-.2,n.z0+2.4),'e')||push('wardrobe',n.x0+.05,n.z0+.2,n.x0+.62,Math.min(n.z1-.2,n.z0+2.4),'w');
 }else if(r.k==='store'){
  if(/WC/.test(r.n))push('wc',n.x1-.7,n.z1-.68,n.x1-.25,n.z1-.05,'s')||push('wc',n.x0+.25,n.z0+.05,n.x0+.7,n.z0+.68,'n');
  if(w>=d)push('wardrobe',n.x0+.05,n.z0+.05,n.x1-.05,n.z0+.65,'n');else push('wardrobe',n.x0+.05,n.z0+.05,n.x0+.65,n.z1-.05,'w');
 }
}

// --- byty nad bývalou garážou (N.01, N.02) — geometria podľa garageFlats ---------
function garageUnits(){
 const {x0,x1,z0,z1}=garage,mid=(x0+x1)/2,land=[mid-1.2,z0,mid+1.2,z0+2.6];
 const mk=(code,a,b)=>{const net={x0:a,x1:b,z0:z0+.15,z1:z1-.15};const area=(b-a)*(net.z1-net.z0)-(1.2-.08)*(2.6-.15);
  return {code,f:2,rects:[[a,net.z0,b,net.z1]],area,rooms:[{name:'Obývačka s kuchyňou a spaním',area:area-12.0},{name:'Kúpeľňa',area:5.4},{name:'Predsieň',area:6.6}],type:'1-izbový'}};
 return [mk('N.01',x0+.15,mid-.08),mk('N.02',mid+.08,x1-.15)];
}

// --- verejné API ----------------------------------------------------------------
let cache=null;
export function apartmentPlan(){
 if(cache)return cache;
 const floors=[floor0(),floor1(),floor2()].map(build);
 const units=new Map(),common=[];
 floors.forEach((fl,f)=>{for(const r of fl.rooms){
  if(!r.u){common.push({f,name:r.n,kind:r.k,area:r.area});continue}
  let code=r.u;const g=/^G([12])(E|W|NE|NW)$/.exec(code);if(g)code=CODES[+g[1]].garden[g[2]];r.code=code;
  if(!units.has(code))units.set(code,{code,f,rooms:[],rects:[]});const u=units.get(code);
  u.rooms.push({name:r.n,area:r.area,kind:r.k});u.rects.push([r.net.x0,r.net.z0,r.net.x1,r.net.z1]);
 }});
 for(const fl of floors)for(const d of fl.doors)if(d.entrance){const g=/^G([12])(E|W|NE|NW)$/.exec(d.entrance);if(g)d.entrance=CODES[+g[1]].garden[g[2]];d.name=`Apartmán ${d.entrance} · vstup`}
 for(const fl of floors)for(const d of fl.doors){const g=/Apartmán G([12])(E|W|NE|NW) /.exec(d.name||'');if(g)d.name=d.name.replace(`G${g[1]}${g[2]}`,CODES[+g[1]].garden[g[2]])}
 const list=[...units.values()].map(u=>{const hab=u.rooms.reduce((a,r)=>a+(HABITABLE[r.kind]||0),0);
  const type=hab<=1?'1-izbový':hab<2?'1,5-izbový':`${Math.round(hab)}-izbový`;
  return {...u,area:u.rooms.reduce((a,r)=>a+r.area,0),type}});
 list.push(...garageUnits());
 list.sort((a,b)=>a.code.localeCompare(b.code,'sk',{numeric:true}));
 cache={floors,units:list,common};return cache;
}
function outsideRectangle(poly,r){
 let remaining=poly;const result=[];
 for(const [axis,limit,sign] of [[0,r.x0,1],[0,r.x1,-1],[1,r.z0,1],[1,r.z1,-1]]){
  const inside=[],outside=[];
  for(let i=0;i<remaining.length;i++){const a=remaining[i],b=remaining[(i+1)%remaining.length],da=(a[axis]-limit)*sign,db=(b[axis]-limit)*sign;
   (da>=0?inside:outside).push(a);if((da>=0)!==(db>=0)){const t=da/(da-db),p=[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];inside.push(p);outside.push(p)}}
  if(outside.length>=3)result.push(outside);remaining=inside;if(!remaining.length)break;
 }
 return result.filter(p=>Math.abs(p.reduce((a,v,i)=>{const q=p[(i+1)%p.length];return a+v[0]*q[1]-q[0]*v[1]},0))>1e-7);
}
const inZone=(f,x,z)=>ZONES[f].some(m=>x>m.x0&&x<m.x1&&z>m.z0&&z<m.z1);
// Nahradí v údajoch podlaží 1.–3. NP pôvodné vnútro novou dispozíciou.
export function applyApartmentPlan(data,furn){
 const plan=apartmentPlan();
 for(let f=0;f<3;f++){const d=data[f],fl=plan.floors[f];
  for(const m of ZONES[f])d.walls=d.walls.flatMap(p=>outsideRectangle(p,m));
  d.windows=d.windows.filter(([x,z,dx,dz])=>!inZone(f,x+dx/2,z+dz/2));
  d.doors=d.doors.filter(o=>!inZone(f,(o.hinge[0]+o.closed[0])/2,(o.hinge[1]+o.closed[1])/2));
  if(furn?.floors?.[f])furn.floors[f]=furn.floors[f].filter(o=>!inZone(f,(o.x0+o.x1)/2,(o.z0+o.z1)/2));
  d.walls.push(...fl.walls.map(p=>p.map(q=>[...q])));d.windows.push(...fl.windows.map(w=>[...w]));d.doors.push(...fl.doors.map(o=>({...o})));
  if(furn?.floors?.[f])furn.floors[f].push(...fl.furniture.map(o=>({...o})));
 }
 return plan;
}
export const doorKeepOut=(data,f)=>data[f].doors.map(d=>({x0:Math.min(d.hinge[0],d.closed[0],d.open[0])-.15,x1:Math.max(d.hinge[0],d.closed[0],d.open[0])+.15,z0:Math.min(d.hinge[1],d.closed[1],d.open[1])-.15,z1:Math.max(d.hinge[1],d.closed[1],d.open[1])+.15}));
