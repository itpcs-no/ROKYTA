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


// --- dva apartmány pre návštevy nad bývalou garážou (3. NP) ---------------------
// Vstup z dennej miestnosti záhradného bloku cez krátku chodbu pri východnej stene; oddelené od izieb obyvateľov.
export function guestFlats(data,furn){
 const f=2,{x0:gx0,x1:gx1,z0:gz0,z1:gz1}=garage,W=data[f],R=furn.floors[f],L=W.walls;
 const nz=16.01,cx0=-3.7,cx1=-2.5,mid=-9.9,zd=19.9;
 const wins=[],doors=[];
 // obvod: sever (západne od bloku), západ, juh, východ
 wall(L,'x',gz0,gx0,-7.94,.3,[[-12.2,-10.6]]);wins.push(win('x',gz0,-11.4,1.6,.9,1.4));
 wall(L,'z',-7.94,gz0,nz,.3);
 wall(L,'z',gx0,gz0,gz1,.3,[[17.6,19.0],[21.4,22.8]]);wins.push(win('z',gx0,18.3,1.4,.9,1.4),win('z',gx0,22.1,1.4,.9,1.4));
 wall(L,'x',gz1,gx0,gx1,.3,[[-12.2,-10.4],[-8.4,-6.6],[-5.6,-4.0]]);wins.push(win('x',gz1,-11.3,1.8,.1,2.1),win('x',gz1,-7.5,1.8,.1,2.1),win('x',gz1,-4.8,1.6,.1,2.1));
 wall(L,'z',gx1,nz,gz1,.3,[[17.6,19.0],[21.4,22.8]]);wins.push(win('z',gx1,18.3,1.4,.9,1.4),win('z',gx1,22.1,1.4,.9,1.4));
 // chodba a deliace steny
 wall(L,'z',cx0,nz,gz1,.15,[[17.4,18.3],[21.2,22.1]]);
 doors.push(door('x',nz,-3.6,1.0,1),door('z',cx0,17.4,.9,-1),door('z',cx0,21.2,.9,-1));
 wall(L,'x',zd,gx0,cx0,.15);
 wall(L,'z',mid,gz0,zd,.12,[[17.2,18.1]]);doors.push(door('z',mid,17.2,.9,1));
 // byt A (2-izbový): spálňa na západe, obývačka s kuchyňou, kúpeľňa
 wall(L,'x',18.1,-9.9,-8.2,.1,[[-9.7,-8.8]]);wall(L,'z',-8.2,nz,18.1,.1);doors.push(door('x',18.1,-9.7,.9,1));
 R.push(F('shower',-9.8,nz+.1,-9.0,nz+.9,'n'),F('wc',-8.9,nz+.1,-8.3,nz+.8,'n'),F('vanity',-9.8,nz+1.1,-9.1,nz+1.7,'n'));
 R.push(F('bed',-12.9,gz0+.3,-11.9,gz0+2.3,'e'),F('bed',-11.7,gz0+.3,-10.7,gz0+2.3,'e'),F('wardrobe',-12.9,zd-1.0,-10.5,zd-.35,'s'));
 R.push(F('kitchen',-5.0,nz+.15,-3.9,nz+2.6,'e'),F('dining',-7.4,18.2,-6.2,19.1,'n'),F('sofa',-9.7,18.7,-8.3,19.6,'s'),F('coffee',-9.3,18.4,-8.4,18.8,'n'));
 // byt B (1-izbový s kuchynským kútom, až 4 osoby)
 wall(L,'x',21.4,-5.9,cx0,.1,[[-5.8,-4.9]]);wall(L,'z',-5.9,zd,21.4,.1);doors.push(door('x',21.4,-5.7,.8,-1));
 R.push(F('shower',-5.8,zd+.1,-5.0,zd+.9,'n'),F('wc',-4.9,zd+.1,-4.3,zd+.8,'n'),F('vanity',-5.8,zd+1.0,-5.1,zd+1.4,'n'));
 R.push(F('bed',-12.9,zd+.4,-11.9,zd+2.4,'e'),F('bed',-11.7,zd+.4,-10.7,zd+2.4,'e'),F('bed',-12.9,gz1-2.4,-11.9,gz1-.4,'e'),F('bed',-11.7,gz1-2.4,-10.7,gz1-.4,'e'));
 R.push(F('kitchen',-9.6,gz1-.8,-7.6,gz1-.2,'s'),F('dining',-8.4,22.0,-7.2,22.9,'n'),F('sofa',-6.8,gz1-1.0,-4.9,gz1-.3,'s'),F('wardrobe',-10.2,zd+.2,-9.6,zd+1.8,'e'));
 W.windows.push(...wins);W.doors.push(...doors);
}

// --- rozloženie krídla --------------------------------------------------------
// riadok: [názov, šírka, druh, lôžka]; druhy: izba, hala, schody, spoj (spojenie so schodiskovým blokom), tech, prech (prechod)
const R1=(n,w)=>[n,w,'izba',1],R2=(n,w)=>[n,w,'izba',2],H=(n,w,k='hala')=>[n,w,k,0];
const PD=[R2('2-lôžková izba',6.4),R1('1-lôžková izba',4.4)];
// izby, ktoré presne vyplnia šírku w (posledná sa mierne roztiahne)
const fill=(w,pat=PD)=>{const o=[];let t=0;for(let i=0;;i++){const r=pat[i%pat.length];if(t+r[1]>w+.001)break;o.push([...r]);t+=r[1]}if(o.length)o[o.length-1][1]=+(o[o.length-1][1]+w-t).toFixed(2);return o};
const ST=()=>H('Schodisko',3,'schody');
function roomsFloor(single,double){ // MediRok
 const rooms=[];const n=Math.max(single,double);
 for(let i=0;i<n;i++){if(i<double)rooms.push(R2('2-lôžková izba',6.4));if(i<single)rooms.push(R1('1-lôžková izba',4.4))}
 const take=cap=>{const o=[];let t=0;while(rooms.length&&t+rooms[0][1]<=cap){const r=rooms.shift();o.push(r);t+=r[1]}return o};
 const S=[ST(),...take(44.6)];const sw=S.reduce((a,r)=>a+r[1],0);
 S.push(H('Spoločenská zóna a terasa',+(X1-X0-sw-3).toFixed(2)),ST());
 const N=[ST(),...take(44.8)];N.push(H('Sesterňa, lôžkový výťah',7,'schody'));
 const nw=N.reduce((a,r)=>a+r[1],0),rem=+(X1-X0-nw-3).toFixed(2);
 if(rem>.4)N.push(H('Sklad prádla, sesterská kuchynka',rem,'sklad'));
 N.push(ST());
 return [S,N];
}
// Dom seniorov: izby na všetkých podlažiach krídla, schodiskový blok (x −3,5…3,5) spája krídlo so záhradným blokom.
const dssRooms=()=>[[ST(),...fill(51.7),ST()],[ST(),H('Sesterňa a sklad',5,'sklad'),...fill(17.35),H('Lôžkový výťah, schodisko',7,'spoj'),...fill(22.35),ST()]];
const DSS=[
 [[ST(),...fill(22.35),H('Hlavný vstup a recepcia',7,'vstup'),...fill(22.35),ST()],
  [ST(),H('Šatne personálu',7),H('Práčovňa a sklad bielizne',6.35,'sklad'),H('Technika a sklad',9,'tech'),H('Lôžkový výťah, schodisko',7,'spoj'),H('Ošetrovňa',7,'zdrav'),H('Rehabilitácia, fyzioterapia',9.35,'rehab'),H('Ergoterapia, dielňa',6,'dielna'),ST()]],
 dssRooms(),dssRooms()];
const MED=[
 [[ST(),H('Vstup, recepcia a čakáreň',9,'vstup'),...[1,2,3,4,5,6].map(i=>H('Ambulancia '+i,5.2,'zdrav')),H('Odber a laboratórium',5.5,'zdrav'),H('Čakáreň',6.3),ST()],
  [H('Technika',3,'tech'),H('Denný stacionár (15 miest)',16,'jedalen'),H('Rehabilitácia',9,'rehab'),H('Ergoterapia',6),H('Šatne personálu',5),H('Lôžkový výťah, schodisko',7,'schody'),H('Lekáreň, sklad',5.7,'sklad'),H('Administratíva',3,'admin')]],
 dssRooms(),dssRooms()];
export const LAYOUTS={dss:DSS,medirok:MED};

function furnishHall(rec,name,kind,x0,x1,zA,zB,back){ // zA..zB = hĺbka miestnosti, back = strana opretia ('n' | 's')
 const cx=(x0+x1)/2,w=x1-x0,cz=(zA+zB)/2;
 const tables=(rows)=>{const n=Math.max(1,Math.floor((w-1)/3.2));for(let i=0;i<n;i++){const c=x0+.6+(w-1.2)*(i+.5)/n;for(const dz of rows){rec.push(F('dining',c-.55,cz+dz-.45,c+.55,cz+dz+.45,'n'));for(const dx of [-.8,.8])rec.push(F('chair',c+dx-.22,cz+dz-.22,c+dx+.22,cz+dz+.22,dx<0?'e':'w'))}}};
 const sofas=()=>{const n=Math.max(1,Math.floor(w/3));for(let i=0;i<n;i++){const c=x0+w*(i+.5)/n;rec.push(F('sofa',c-.9,back==='n'?zA+.15:zB-.95,c+.9,back==='n'?zA+.9:zB-.2,back),F('coffee',c-.5,cz-.3,c+.5,cz+.3,'n'))}};
 if(kind==='jedalen')tables(zB-zA>6?[-1.8,-.6,.6,1.8]:[-1.2,1.2]);
 else if(kind==='klub')sofas();
 else if(kind==='dielna')tables(zB-zA>6?[-1.2,1.2]:[0]);
 else if(kind==='hala'){if(/Spoločen|Kaviar|Kaplnka|Čakáreň|Denná|Ergo/.test(name))sofas()}
 else if(kind==='admin'||kind==='zdrav'){rec.push(F('desk',cx-.7,zA+.4,cx+.7,zA+1.1,'n'),F('chair',cx-.22,zA+1.2,cx+.22,zA+1.64,'n'))}
 else if(kind==='vstup'){rec.push(F('desk',x0+.8,cz-.4,x0+2.4,cz+.3,'n'),F('sofa',x1-2.5,back==='n'?zA+.15:zB-.95,x1-.6,back==='n'?zA+.9:zB-.2,back))}
 else if(kind==='kuchyna'){rec.push(F('kitchen',x0+.2,zA+.2,x1-.2,zA+.9,'n'),F('kitchen',x0+.2,zB-.9,x1-.2,zB-.2,'s'),F('dining',cx-1,cz-.45,cx+1,cz+.45,'n'))}
 else if(kind==='sklad'){rec.push(F('wardrobe',x0+.2,zA+.2,x1-.2,zA+.8,'n'))}
}

// Záhradný blok (pri bývalej garáži) a bývalá garáž
const BX0=-7.94,BX1=10.89,BZ0=-1.42,BZ1=16.01,CX0=-4.81,CX1=4.91;
const THIN=.15;

// Zostaví údaje o podlažiach pre variant ('dss' | 'medirok').
export function buildVariant(v,orig){
 const lay=LAYOUTS[v];if(!lay)return null;
 const data=orig.map(l=>({...l,walls:[],windows:[],doors:[]}));
 data[3]=orig[3];
 const furn={source:'Variant '+v,floors:[[],[],[],[]]};const info=[];
 // múr s oknami rozmiestnenými po 3,6 m; skip = otvory (dvere, brána)
 const wallW=(W,ax,fixed,a,b,skip=[],h=1.4,bottom=.9)=>{const n=Math.max(1,Math.floor((b-a)/3.6)),gaps=[];
  for(let k=0;k<n;k++){const c=a+(b-a)*(k+.5)/n;if(skip.some(([p,q])=>c+.8>p&&c-.8<q))continue;gaps.push([c-.8,c+.8]);W.windows.push(win(ax,fixed,c,1.6,bottom,h))}
  wall(W.walls,ax,fixed,a,b,.3,[...gaps,...skip])};
 // riadky miestností s chodbovou stenou
 const rowsBuild=(f,W,R,defs,corGaps)=>{const L=W.walls;
  for(const [row,za,zb,side,xs,zc] of defs){let x=xs;
   for(const r of row){
    const x1=x+r[1],[name,w,kind,beds]=r;
    if(x>xs+.01)wall(L,'z',x,za,zb,THIN);
    if(kind==='prech'){x=x1;continue}
    const dw=kind==='schody'||kind==='spoj'?1.2:kind==='izba'?.9:(kind==='hala'||kind==='jedalen'||kind==='vstup'||kind==='rehab'||kind==='dielna')?1.6:.9,dx=kind==='izba'?x1-1.15:(x+x1)/2-dw/2;
    (corGaps[zc]=corGaps[zc]||[]).push([dx,dx+dw]);W.doors.push(door('x',zc,dx,dw,side==='s'?-1:1));
    if(kind==='izba'){
     const xa=x+.075,xb=x+1.95,cz=side==='s'?zb:za; // kúpeľňa je vždy pri chodbe, vnútri budovy
     const wz=side==='s'?cz-2.4:cz+2.4,z0=Math.min(wz,cz),z1=Math.max(wz,cz);
     wall(L,'x',wz,xa,xb,.1,[[xa+.25,xa+1.05]]);wall(L,'z',xb,z0,z1,.1);
     W.doors.push(door('x',wz,xa+.25,.8,side==='s'?-1:1));
     bathroom(R,xa,z0,xb,z1,side);
     const bedZ=side==='s'?[za+.15,za+2.15]:[zb-2.15,zb-.15],bx=x+(w>5?1.4:.8)+(beds===2?0:.4);
     R.push(F('bed',bx,bedZ[0],bx+(beds===2?1.7:1.0),bedZ[1],side==='s'?'n':'s'));
     if(beds===2)R.push(F('bed',Math.min(x+3.5,x1-1.5),bedZ[0],Math.min(x+3.5,x1-1.5)+1,bedZ[1],side==='s'?'n':'s'));
     R.push(F('wardrobe',x1-.7,side==='s'?za+.3:zb-2.1,x1-.1,side==='s'?za+2.1:zb-.3,'e'));
     info.push({f,name,beds,x,x1,za,zb});
    }else furnishHall(R,name,kind,x,x1,za,zb,side==='s'?'s':'n');
    x=x1;
   }
  }};
 for(let f=0;f<3;f++){
  const W=data[f],L=W.walls,R=furn.floors[f],[S,N]=lay[f];
  // obvod ostatných častí (spojovací blok, pre f=0 aj garáž); záhradný blok a garáž 2. NP sa stavajú ručne nižšie
  footprints[f].forEach(([a,b,c,d],i)=>{
   if(i===0||i===2||(i===3&&f>=1))return;
   const near=(x,z)=>footprints[f].some((r,j)=>j!==i&&x>r[0]+.05&&x<r[2]-.05&&z>r[1]+.05&&z<r[3]-.05);
   const e=[['x',b,a,c],['x',d,a,c],['z',a,b,d],['z',c,b,d]];
   for(const [ax,fx,s,t] of e){
    const mid=(s+t)/2,pt=ax==='x'?[mid,fx]:[fx,mid];if(near(pt[0],pt[1]))continue;
    const n=Math.max(1,Math.floor((t-s)/3.6)),gaps=[];
    for(let k=0;k<n;k++){const c0=s+(t-s)*(k+.5)/n;gaps.push([c0-.8,c0+.8]);W.windows.push(win(ax,fx,c0,1.6,.9,1.4))}
    wall(L,ax,fx,s,t,.3,gaps);
   }
  });
  // obvod záhradného bloku
  wallW(W,'x',BZ0,BX0,CX0);wallW(W,'x',BZ0,CX1,BX1);
  wallW(W,'z',BX1,BZ0,BZ1,f===1?[[2.9,4.7]]:[]);wallW(W,'z',BX0,BZ0,BZ1);
  wallW(W,'x',BZ1,BX0,BX1,f===1?[[-6.6,-5.2]]:f===2?[[-3.6,-2.6]]:[]);
  if(f===1)W.doors.push(door('z',BX1,2.9,1.8,-1));
  if(f===1)W.doors.push(door('x',BZ1,-6.6,1.4,-1));
  // krídlo: obvod
  const ex=(row,outerZ)=>{let x=X0;const gaps=[];let svc=false;
   for(const r of row){const c=x+r[1]/2;
    if(r[2]==='vstup'&&outerZ===ZS&&f===0){gaps.push([c-.9,c+.9]);x+=r[1];continue}
    if(r[2]==='spoj'&&outerZ===ZN){gaps.push([c-1.2,c+1.2]);x+=r[1];continue}
    if(outerZ===ZN&&f===0&&(r[2]==='sklad'||r[2]==='kuchyna')&&!svc){svc=true;gaps.push([c-.6,c+.6]);W.doors.push(door('x',ZN,c-.6,1.2,-1));x+=r[1];continue}
    const tall=r[2]!=='izba'&&r[2]!=='schody'&&r[2]!=='tech'&&r[2]!=='sklad'&&r[2]!=='spoj';
    if(r[2]!=='schody'&&r[2]!=='tech'&&r[2]!=='sklad'&&r[2]!=='spoj'){const len=Math.min(r[1]-.8,r[2]==='izba'?(r[1]>5?2.4:1.6):3.6);gaps.push([c-len/2,c+len/2]);W.windows.push(win('x',outerZ,c,len,tall?.1:.9,tall?2.1:1.4))}
    x+=r[1]}
   return gaps};
  const gS=ex(S,ZS),gN=ex(N,ZN);
  wall(L,'x',ZS,X0,X1,.3,gS);wall(L,'x',ZN,X0,X1,.3,gN);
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
  const corGaps={[ZC0]:[],[ZC1]:[]};
  rowsBuild(f,W,R,[[S,ZS,ZC0,'s',X0,ZC0],[N,ZC1,ZN,'n',X0,ZC1]],corGaps);
  wall(L,'x',ZC0,X0,X1,THIN,corGaps[ZC0]);wall(L,'x',ZC1,X0,X1,THIN,corGaps[ZC1]);
  if(f===0){ // hlavný vstup z juhu
   const vi=S.findIndex(r=>r[2]==='vstup');
   if(vi>=0){let x=X0;for(let i=0;i<vi;i++)x+=S[i][1];W.doors.push(door('x',ZS,x+S[vi][1]/2-.9,1.8,1))}
  }
  // vnútro záhradného bloku
  dssBlock(f,W,R,rowsBuild,v);
  if(f<3)wall(L,'x',BZ0,CX0,CX1,THIN,f===1?[[-2.4,-1.5],[3.2,4.1]]:[[.42,2.52]]);
 }
 // bývalá garáž (úroveň 2. NP): vľavo administratíva, vpravo príjem tovaru a vjazd pre zásobovanie, prepojený s kuchyňou
 {const {x0:a,x1:c,z0:b,z1:d}=garage,Wg=data[1],L=Wg.walls,R=furn.floors[1],mid=-7.72;
  wall(L,'x',b,a,BX0,.3,[[a+1.4,a+3]]);Wg.windows.push(win('x',b,a+2.2,1.6,.9,1.4));
  wall(L,'z',a,b,d,.3,[[b+3.5,b+5.1]]);Wg.windows.push(win('z',a,b+4.3,1.6,.9,1.4));
  wall(L,'x',d,a,c,.3,[[a+1.2,a+2.2],[a+6,a+8.6]]);Wg.windows.push(win('x',d,a+1.7,1.0,.9,1.4));
  wall(L,'z',c,b,d,.3,[[17.5,22.8]]); // vjazd pre vozidlá a zásobovanie
  wall(L,'z',mid,b,d,.15,[[b+4,b+5]]);Wg.doors.push(door('z',mid,b+4,1,1));
  Wg.doors.push(door('x',d,a+1.2,1.0,-1));
  R.push(F('desk',a+.6,b+1.2,a+2.2,b+1.9,'n'),F('chair',a+1.1,b+2.0,a+1.55,b+2.44,'n'),F('desk',a+3.0,b+1.2,a+4.6,b+1.9,'n'),F('chair',a+3.5,b+2.0,a+3.95,b+2.44,'n'),F('dining',a+1.5,b+5.5,a+3.5,b+6.4,'n'));
  R.push(F('wardrobe',mid+.3,d-.9,mid+2.8,d-.3,'s'),F('wardrobe',mid+.3,b+.8,mid+2.8,b+1.4,'n'));
 }
 return {data,furn,info};
}

// Záhradný blok Domu seniorov
function dssBlock(f,W,R,rowsBuild,v){
 const med=v==='medirok';
 const L=W.walls,D=W.doors;
 if(f===0){ // 1. NP: chodba pozdĺž bloku a miestnosti na záujmové činnosti
  wall(L,'z',.42,BZ0,BZ1,THIN,[[1.2,2.1],[6.4,7.3],[11.6,12.5]]);wall(L,'z',2.52,BZ0,BZ1,THIN,[[1.2,2.1],[6.4,7.3],[11.6,12.5]]);
  for(const z of [4.39,10.2]){wall(L,'x',z,BX0,.42,THIN);wall(L,'x',z,2.52,BX1,THIN)}
  wall(L,'x',BZ0,CX0,.42,THIN,[[-2.4,-1.5]]);wall(L,'x',BZ0,2.52,CX1,THIN,[[3.2,4.1]]);
  for(const [x,y0,y1] of [[.42,1.2,2.1],[.42,6.4,7.3],[.42,11.6,12.5],[2.52,1.2,2.1],[2.52,6.4,7.3],[2.52,11.6,12.5]])D.push(door('z',x,y0,.9,x<1?-1:1));
  furnishHall(R,med?'Rehabilitácia – telocvičňa':'Pohybová miestnosť a cvičebňa','hala',BX0,.42,BZ0,4.39,'n');
  furnishHall(R,med?'Ergoterapia a dielňa':'Ateliér a dielňa','dielna',BX0,.42,4.39,10.2,'n');
  furnishHall(R,med?'Denný stacionár':'Knižnica a klubovňa','klub',BX0,.42,10.2,BZ1,'s');
  furnishHall(R,med?'Procedúry a odbery':'Hudobná a spoločenská miestnosť','klub',2.52,BX1,BZ0,4.39,'n');
  furnishHall(R,med?'Čakáreň':'Kaplnka – miestnosť ticha','hala',2.52,BX1,4.39,10.2,'n');
  furnishHall(R,med?'Lekáreň a sklad zdravotníckeho materiálu':'Kaderníctvo a pedikúra','zdrav',2.52,BX1,10.2,BZ1,'s');
 }else if(f===1){ // 2. NP: úroveň vjazdu a zásobovania – kuchyňa pri garáži, jedáleň, spoločenská a návštevná miestnosť
  wall(L,'x',8.5,BX0,BX1,THIN,[[4.0,5.6]]);
  wall(L,'z',-1.0,8.5,BZ1,THIN,[[10.2,11.6]]); // výdajné okno medzi kuchyňou a jedálňou
  wall(L,'z',2.5,BZ0,8.5,THIN,[[3.0,4.4]]);
  wall(L,'x',BZ0,CX0,2.5,THIN,[[-2.4,-1.5]]);wall(L,'x',BZ0,2.5,CX1,THIN,[[3.2,4.1]]);
  D.push(door('x',8.5,4.0,1.6,-1),door('z',2.5,3.0,1.4,1),door('z',-1.0,10.2,1.4,1));
  furnishHall(R,'Kuchyňa – príprava a výdaj','kuchyna',BX0,-1.0,8.5,BZ1,'s');
  furnishHall(R,'Jedáleň','jedalen',-1.0,BX1,8.5,BZ1,'s');
  furnishHall(R,'Spoločenská miestnosť','klub',BX0,2.5,BZ0,8.5,'n');
  furnishHall(R,'Kaviareň a návštevná miestnosť','klub',2.5,BX1,BZ0,8.5,'n');
 }else{ // 3. NP: izby okolo chodby a denná miestnosť na juhu
  const A=[R2('2-lôžková izba',6.94),H('Prechod',2.1,'prech'),R2('2-lôžková izba',4.9),R2('2-lôžková izba',4.89)];
  const B=[R1('1-lôžková izba',4.18),R1('1-lôžková izba',4.18),H('Prechod',2.1,'prech'),R1('1-lôžková izba',4.185),R1('1-lôžková izba',4.185)];
  const cg={3.98:[],6.08:[]};
  rowsBuild(f,W,R,[[A,BZ0,3.98,'s',BX0,3.98],[B,6.08,11.48,'n',BX0,6.08]],cg);
  wall(L,'x',3.98,BX0,BX1,THIN,cg[3.98]);wall(L,'x',6.08,BX0,BX1,THIN,cg[6.08]);
  wall(L,'x',BZ0,CX0,-1.0,THIN);wall(L,'x',BZ0,1.1,CX1,THIN);
  wall(L,'x',11.48,BX0,BX1,THIN,[[.42,2.52]]);
  furnishHall(R,'Denná miestnosť a terasa','klub',BX0,BX1,11.48,BZ1,'s');
 }
}
