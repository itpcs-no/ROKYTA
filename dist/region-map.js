// Širšie okolie podľa výrezu mapy (sever hore) a leteckých snímok z roku 2007.
// Orientácia modelu: doprava na mape = záporné x, sever = kladné z (pozri site-layout.js).
// Verejná cesta (Kučišdorfská dolina) vedie západne od areálu, nižšie sa stáča na juhovýchod;
// druhá cesta vedie z východnej strany areálu na juh a pri jazere sa spája s ostatnými.
export const roadPublicSouth=[[51.5,-65],[66,-95],[85,-125],[110,-150],[141,-165],[177,-172],[230,-180]];
export const roadPublicNorth=[[51.5,70],[49,90],[46,115],[40,145],[30,180],[20,230]];
export const roadLink=[[177,-172],[165,-200],[130,-235],[90,-262],[47,-279]];
export const roadEast=[[-63,-36],[-48,-60],[-32,-90],[-18,-125],[-2,-160],[14,-195],[30,-235],[47,-279],[44,-310],[38,-350],[30,-400]];
export const roads=[roadPublicSouth,roadPublicNorth,roadLink,roadEast];
// otvorená pasienka medzi cestami južne od areálu
export const meadow=[[-32,-58],[44,-58],[51.5,-65],[66,-95],[85,-125],[110,-150],[141,-165],[165,-200],[130,-235],[90,-262],[47,-279],[34,-246],[22,-215],[8,-175],[0,-150],[-12,-110],[-22,-85],[-32,-62]];
export function inPoly(x,z,p){let o=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)o=!o}return o}
export function distToRoads(x,z){let best=1e9;for(const r of roads)for(let i=1;i<r.length;i++){const [a,b]=r[i-1],[c,d]=r[i],dx=c-a,dz=d-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));best=Math.min(best,Math.hypot(x-a-t*dx,z-b-t*dz))}return best}
export const inMeadow=(x,z)=>inPoly(x,z,meadow);
