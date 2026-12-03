import {footprints,garage,levels} from './project-geometry.js';
// Dom seniorov a MediRok používajú rovnaké vonkajšie múry a terén ako apartmány,
// ale vnútro (steny, okná, dvere, nábytok) sa generuje podľa vlastnej dispozície.
const X0=-28.85,X1=28.85,ZS=-22.98,ZN=-10.08,D=5.4,COR=2.1;
const ZC0=ZS+D,ZC1=ZC0+COR;

// --- stavebné pomôcky -------------------------------------------------------
const rect=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
// Múr po osi x (konštantné z) alebo po osi z (konštantné x), s medzerami pre okná a dvere.
function wall(L,axis,fixed,a0,a1,t,gaps=[]){
 const g=[...gaps].sort((p,q)=>p[0]-q[0]);let s=a0;
 const seg=(p,q)=>{if(q-p<.04)return;L.push(axis==='x'?rect(p,fixed-t/2,q,fixed+t/2):rect(fixed-t/2,p,fixed+t/2,q))};
 for(const [p,q] of g){seg(s,Math.max(s,p));s=Math.max(s,q)}seg(s,a1);
}
const door=(axis,fixed,at,w,into=1,ext=false)=>axis==='x'
 ?{hinge:[at,fixed],closed:[at+w,fixed],open:[at,fixed+into*w],width:w,height:2.05,...(ext?{}:{})}
 :{hinge:[fixed,at],closed:[fixed,at+w],open:[fixed+into*w,at],width:w,height:2.05};
const win=(axis,fixed,c,len,bottom=.9,h=1.4)=>axis==='x'?[c-len/2,fixed-.15,len,.3,bottom,h]:[fixed-.15,c-len/2,.3,len,bottom,h];

// --- nábytok ----------------------------------------------------------------
const F=(type,x0,z0,x1,z1,side='n')=>({type,x0,z0,x1,z1,side});
function bathroom(rec,x0,z0,x1,z1,side){ // malá kúpeľňa v rohu: sprcha, WC, umývadlo
 rec.push(F('shower',x0+.1,z0+.1,x0+.95,z0+.95,side),F('wc',x1-.75,z0+.1,x1-.1,z0+.8,side),F('vanity',x0+.1,z1-.6,x0+.9,z1-.12,side));
}

// --- dva byty nad bývalou garážou (všetky varianty) ---------------------------
export function garageFlats(data,furn){
 const f=2,{x0:gx0,x1:gx1,z0:gz0,z1:gz1}=garage,mid=(gx0+gx1)/2,W=data[f],R=furn.floors[f];
 const L=W.walls,doors=[],wins=[];
 // obvodové múry
 const nGaps=[[gx0+2.7,gx0+3.6],[gx1-3.6,gx1-2.7]].map(([a,b])=>[a,b]);
 wall(L,'x',gz0,gx0,gx1,.3,nGaps);
 const sc=[(gx0+mid)/2,(mid+gx1)/2];
 wall(L,'x',gz1,gx0,gx1,.3,sc.map(c=>[c-1.2,c+1.2]));
 wall(L,'z',gx0,gz0,gz1,.3,[[gz0+3.1,gz0+5.1]]);
 wall(L,'z',gx1,gz0,gz1,.3,[[gz0+3.1,gz0+5.1]]);
 wall(L,'z',mid,gz0,gz1,.16);
 // kúpeľne
 for(const s of [0,1]){
  const bx=s?gx1-.15:gx0+.15,bx2=s?gx1-2.4:gx0+2.4,xa=Math.min(bx,bx2),xb=Math.max(bx,bx2);
  wall(L,'x',gz0+2.6,xa,xb,.1,[[xa+.3,xa+1.2]]);wall(L,'z',s?xa:xb,gz0,gz0+2.6,.1);
  doors.push(door('x',gz0+2.6,xa+.3,.8,1));
 }
 for(const [a,b] of nGaps)doors.push(door('x',gz0,a,b-a,1));
 sc.forEach(c=>wins.push(win('x',gz1,c,2.4,.1,2.1)));
 wins.push(win('z',gx0,gz0+4.1,2,.9,1.4),win('z',gx1,gz0+4.1,2,.9,1.4));
 W.windows.push(...wins);W.doors.push(...doors);
 // nábytok: západný byt (0) a východný byt (1, zrkadlovo)
 for(const s of [0,1]){
  const o=s?gx1:gx0,d=s?-1:1,mx=(v)=>o+d*v,box=(type,a,b,c,e,side)=>{const xa=mx(a),xb=mx(c);R.push(F(type,Math.min(xa,xb),b,Math.max(xa,xb),e,side))};
  const wallSide=s?'e':'w',farSide=s?'w':'e';
  bathroom(R,Math.min(mx(.15),mx(2.4)),gz0+.15,Math.max(mx(.15),mx(2.4)),gz0+2.6,'n');
  box('bed',.4,gz1-2.4,2.0,gz1-.35,'s');box('wardrobe',5.0,gz0+4.6,5.3,gz0+6.4,farSide);
  box('kitchen',.18,gz0+3.4,.8,gz0+5.8,wallSide);box('dining',1.6,gz0+3.6,2.5,gz0+5.2,'n');
  box('sofa',2.6,gz0+6.4,4.6,gz0+7.2,'s');box('coffee',3.0,gz0+5.4,4.0,gz0+6.0,'n');
 }
}

// --- rozloženie krídla --------------------------------------------------------
// riadok: [názov, šírka, druh, lôžka, spec]; druhy: izba, hala, schody, tech
const R1=(n,w)=>[n,w,'izba',1],R2=(n,w)=>[n,w,'izba',2],H=(n,w,k='hala')=>[n,w,k,0];
function roomsFloor(single,double,guest){
 const rooms=[];const n=Math.max(single,double);
 for(let i=0;i<n;i++){if(i<double)rooms.push(R2('2-lôžková izba',6.4));if(i<single)rooms.push(R1('1-lôžková izba',4.4))}
 const take=cap=>{const o=[];let t=0;while(rooms.length&&t+rooms[0][1]<=cap){const r=rooms.shift();o.push(r);t+=r[1]}return o};
 const S=[H('Schodisko',3,'schody'),...take(44.6)];const sw=S.reduce((a,r)=>a+r[1],0);
 S.push(H('Spoločenská zóna a terasa',+(X1-X0-sw-3).toFixed(2)),H('Schodisko',3,'schody'));
 const N=[H('Schodisko',3,'schody'),...take(44.8)];N.push(H('Sesterňa, lôžkový výťah',7,'schody'));
 const nw=N.reduce((a,r)=>a+r[1],0),rem=+(X1-X0-nw-3).toFixed(2);
 if(rem>=4.2)N.push(guest?H('Hosťovská izba pre návštevy',rem,'hosti'):H('Sklad prádla, sesterská kuchynka',rem,'sklad'));
 else if(rem>.4)N.push(H('Sklad prádla, sesterská kuchynka',rem,'sklad'));
 N.push(H('Schodisko',3,'schody'));
 return [S,N];
}
const DSS=[
 [[H('Schodisko',3,'schody'),H('Kaplnka – miestnosť ticha',4.4),H('Hlavný vstup a recepcia',6.5,'vstup'),H('Kaviareň pre návštevy',7),H('Jedáleň (47 miest)',15.8,'jedalen'),H('Spoločenská miestnosť',9),H('Denná aktivita, ergoterapia',9),H('Schodisko',3,'schody')],
  [H('Technika',3,'tech'),H('Šatne personálu',6.7),H('Sklad bielizne',6,'sklad'),H('Kuchyňa – regenerácia a výdaj',7.5,'kuchyna'),H('Príjem tovaru a sklad potravín',7,'sklad'),H('Lôžkový výťah, schodisko',7,'schody'),H('Ošetrovňa',7,'zdrav'),H('Rehabilitácia',9,'rehab'),H('Vedenie a administratíva',4.5,'admin')]],
 roomsFloor(6,9,true),roomsFloor(7,8,true)];
const MED=[
 [[H('Schodisko',3,'schody'),H('Vstup, recepcia a čakáreň',9,'vstup'),...[1,2,3,4,5,6].map(i=>H('Ambulancia '+i,5.2,'zdrav')),H('Odber a laboratórium',5.5,'zdrav'),H('Čakáreň',6.3),H('Schodisko',3,'schody')],
  [H('Technika',3,'tech'),H('Denný stacionár (15 miest)',16,'jedalen'),H('Rehabilitácia',9,'rehab'),H('Ergoterapia',6),H('Šatne personálu',5),H('Lôžkový výťah, schodisko',7,'schody'),H('Lekáreň, sklad',5.7,'sklad'),H('Administratíva',3,'admin')]],
 roomsFloor(12,5,false),roomsFloor(12,5,false)];
export const LAYOUTS={dss:DSS,medirok:MED};

function furnishHall(rec,name,kind,x0,x1,zA,zB,back){ // zA..zB = hĺbka miestnosti, back = strana opretia ('n' | 's')
 const cx=(x0+x1)/2,w=x1-x0,cz=(zA+zB)/2;
 if(kind==='jedalen'){const n=Math.max(2,Math.floor((w-1)/3.2));for(let i=0;i<n;i++){const c=x0+.6+(w-1.2)*(i+.5)/n;for(const dz of [-1.2,1.2]){rec.push(F('dining',c-.55,cz+dz-.45,c+.55,cz+dz+.45,'n'));for(const dx of [-.8,.8])rec.push(F('chair',c+dx-.22,cz+dz-.22,c+dx+.22,cz+dz+.22,dx<0?'e':'w'))}}}
 else if(kind==='hala'){if(/Spoločen|Kaviar|Kaplnka|Čakáreň|Denná|Ergo/.test(name)){const n=Math.max(1,Math.floor(w/3));for(let i=0;i<n;i++){const c=x0+w*(i+.5)/n;rec.push(F('sofa',c-.9,back==='n'?zA+.15:zB-.95,c+.9,back==='n'?zA+.9:zB-.2,back),F('coffee',c-.5,cz-.3,c+.5,cz+.3,'n'))}}}
 else if(kind==='admin'||kind==='zdrav'){rec.push(F('desk',cx-.7,zA+.4,cx+.7,zA+1.1,'n'),F('chair',cx-.22,zA+1.2,cx+.22,zA+1.64,'n'))}
 else if(kind==='vstup'){rec.push(F('desk',x0+.8,cz-.4,x0+2.4,cz+.3,'n'),F('sofa',x1-2.5,back==='n'?zA+.15:zB-.95,x1-.6,back==='n'?zA+.9:zB-.2,back))}
 else if(kind==='kuchyna'){rec.push(F('kitchen',x0+.2,zA+.2,x1-.2,zA+.9,'n'),F('kitchen',x0+.2,zB-.9,x1-.2,zB-.2,'s'))}
 else if(kind==='hosti'){rec.push(F('bed',x0+.3,back==='n'?zA+.2:zB-2.2,x0+1.9,back==='n'?zA+2.2:zB-.2,back),F('wardrobe',x1-.9,zA+.3,x1-.25,zA+2.1,'e'))}
}

// Zostaví údaje o podlažiach pre variant ('dss' | 'medirok').
export function buildVariant(v,orig){
 const lay=LAYOUTS[v];if(!lay)return null;
 const data=orig.map(l=>({...l,walls:[],windows:[],doors:[]}));
 data[3]=orig[3];
 const furn={source:'Variant '+v,floors:[[],[],[],[]]};const info=[];
 for(let f=0;f<3;f++){
  const W=data[f],L=W.walls,R=furn.floors[f],[S,N]=lay[f];
  const zN1=f===2?ZN:ZN;
  // obvod všetkých častí podlažia
  footprints[f].forEach(([a,b,c,d],i)=>{
   if(i===0)return;
   const near=(x,z)=>footprints[f].some((r,j)=>j!==i&&x>r[0]+.05&&x<r[2]-.05&&z>r[1]+.05&&z<r[3]-.05);
   const e=[['x',b,a,c],['x',d,a,c],['z',a,b,d],['z',c,b,d]];
   for(const [ax,fx,s,t] of e){
    const mid=(s+t)/2,pt=ax==='x'?[mid,fx]:[fx,mid];if(near(pt[0],pt[1]))continue;
    const n=Math.max(1,Math.floor((t-s)/3.6)),gaps=[];
    for(let k=0;k<n;k++){const c0=s+(t-s)*(k+.5)/n;gaps.push([c0-.8,c0+.8]);W.windows.push(win(ax,fx,c0,1.6,.9,1.4))}
    wall(L,ax,fx,s,t,.3,gaps);
   }
  });
  // záhradné krídlo: spoločná hala s posedením a jedálenskými stolmi
  {const r=footprints[f][2];if(r){const [a,b,c2,d2]=r,hall=f===0?'dining':'sofa';
   for(let x=a+1.5;x<c2-1.6;x+=3.6)for(let z=b+1.5;z<d2-1.6;z+=4.2){
    if(hall==='dining'){R.push(F('dining',x,z,x+1.1,z+.9,'n'));for(const dx of [-.3,1.2])R.push(F('chair',x+dx,z+.2,x+dx+.44,z+.64,dx<0?'e':'w'))}
    else R.push(F('sofa',x,z,x+1.8,z+.75,'s'),F('coffee',x+.5,z+1.1,x+1.3,z+1.7,'n'))}}}
  // krídlo: obvod
  const ex=(z,row,outerZ)=>{ // okná a dvere vonkajšej steny riadka
   let x=X0;const gaps=[];
   for(const r of row){const c=x+r[1]/2;if(r[2]==='vstup'&&outerZ===ZS&&f===0){gaps.push([c-.9,c+.9]);x+=r[1];continue}const tall=r[2]!=='izba'&&r[2]!=='schody'&&r[2]!=='tech'&&r[2]!=='sklad';
    if(outerZ===ZN&&f===0&&(r[2]==='sklad'||r[2]==='kuchyna'||r[2]==='tech'&&false)&&!ex.svc){ex.svc=1;gaps.push([c-.6,c+.6]);W.doors.push(door('x',ZN,c-.6,1.2,-1));x+=r[1];continue}
    if(r[2]!=='schody'&&r[2]!=='tech'&&r[2]!=='sklad'){const len=Math.min(r[1]-.8,r[2]==='izba'?(r[1]>5?2.4:1.6):3.6);gaps.push([c-len/2,c+len/2]);W.windows.push(win('x',outerZ,c,len,tall?.1:.9,tall?2.1:1.4))}
    x+=r[1]}
   return gaps};
  ex.svc=0;const gS=ex(ZS,S,ZS);ex.svc=0;const gN=ex(ZN,N,ZN);
  wall(L,'x',ZS,X0,X1,.3,gS.filter(g=>g.length));wall(L,'x',ZN,X0,X1,.3,gN);
  { // bočné steny krídla: okná izieb, okno alebo vchod na konci chodby
   const zs=(ZS+ZC0)/2,zn=(ZC1+ZN)/2,zc=(ZC0+ZC1)/2;
   for(const [fx,into] of [[X0,1],[X1,-1]]){
    const gaps=[[zs-.8,zs+.8],[zn-.8,zn+.8]];
    W.windows.push(win('z',fx,zs,1.6,.9,1.4),win('z',fx,zn,1.6,.9,1.4));
    if(f===0){gaps.push([zc-.9,zc+.9]);W.doors.push(door('z',fx,zc-.9,1.8,into))}
    else{gaps.push([zc-.7,zc+.7]);W.windows.push(win('z',fx,zc,1.4,.9,1.4))}
    wall(L,'z',fx,ZS,ZN,.3,gaps);
   }
  }
  // priečky, dvere do chodby, nábytok
  const rows=[[S,ZS,ZC0,'s'],[N,ZC1,ZN,'n']];
  const corGaps={[ZC0]:[],[ZC1]:[]};
  for(const [row,za,zb,side] of rows){
   const zc=side==='s'?ZC0:ZC1;let x=X0;
   for(const r of row){
    const x1=x+r[1],[name,w,kind,beds]=r;
    if(x>X0+.01)wall(L,'z',x,za,zb,.15);
    const dw=kind==='schody'?1.2:kind==='izba'?.9:kind==='hala'||kind==='jedalen'||kind==='vstup'?1.6:.9,dx=kind==='izba'?x1-1.15:(x+x1)/2-dw/2;
    corGaps[zc].push([dx,dx+dw]);W.doors.push(door('x',zc,dx,dw,side==='s'?-1:1));
    if(kind==='izba'){
     // ensuite kúpeľňa pri chodbe
     const xa=x+.075,xb=x+1.95,cz=side==='s'?zb:za; // kúpeľňa je vždy pri chodbe, vnútri budovy
     const wz=side==='s'?cz-2.4:cz+2.4,z0=Math.min(wz,cz),z1=Math.max(wz,cz);
     wall(L,'x',wz,xa,xb,.1,[[xa+.25,xa+1.05]]);wall(L,'z',xb,z0,z1,.1);
     W.doors.push(door('x',wz,xa+.25,.8,side==='s'?-1:1));
     bathroom(R,xa,z0,xb,z1,side);
     const bedZ=side==='s'?[za+.15,za+2.15]:[zb-2.15,zb-.15];
     R.push(F('bed',x+(w>5?1.4:.8)+ (beds===2?0:.4),bedZ[0],x+(w>5?1.4:.8)+(beds===2?0:.4)+(beds===2?1.7:1.0),bedZ[1],side==='s'?'n':'s'));
     if(beds===2)R.push(F('bed',x+3.5,bedZ[0],x+4.5,bedZ[1],side==='s'?'n':'s'));
     R.push(F('wardrobe',x1-.7,side==='s'?za+.3:zb-2.1,x1-.1,side==='s'?za+2.1:zb-.3,'e'));
     info.push({f,name,beds,x,x1,za,zb});
    }else furnishHall(R,name,kind,x,x1,za,zb,side==='s'?'s':'n');
    x=x1;
   }
  }
  wall(L,'x',ZC0,X0,X1,.15,corGaps[ZC0]);wall(L,'x',ZC1,X0,X1,.15,corGaps[ZC1]);
  if(f===0){ // hlavný vstup z juhu
   const vi=S.findIndex(r=>r[2]==='vstup');
   if(vi>=0){let x=X0;for(let i=0;i<vi;i++)x+=S[i][1];W.doors.push(door('x',ZS,x+S[vi][1]/2-.9,1.8,1))}
  }
 }
 // garáž = administratíva a hosťovský byt (podlažie 1), byty nad ňou sú v garageFlats
 {const {x0:a,x1:c,z0:b,z1:d}=garage,L=data[1].walls,R=furn.floors[1],mid=(a+c)/2;
  wall(L,'z',mid,b,d,.15,[[b+3.5,b+4.4]]);data[1].doors.push(door('z',mid,b+3.5,.9,1));
  R.push(F('desk',a+.6,b+.5,a+2.2,b+1.2,'n'),F('chair',a+1.1,b+1.3,a+1.55,b+1.74,'n'),F('desk',a+3.0,b+.5,a+4.6,b+1.2,'n'),F('chair',a+3.5,b+1.3,a+3.95,b+1.74,'n'),F('dining',a+1.5,b+4.0,a+3.5,b+4.9,'n'));
  R.push(F('bed',mid+.4,d-2.3,mid+2.0,d-.4,'s'),F('wardrobe',c-.7,b+.5,c-.15,b+2.3,'e'),F('sofa',mid+.6,b+.5,mid+2.4,b+1.2,'n'));
  // vstup do garáže z juhu a okná
  data[1].doors.push(door('x',d,a+1.0,1.0,-1),door('x',d,mid+1.2,1.0,-1));
 }
 return {data,furn,info};
}
