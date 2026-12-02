import json, openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter as L
from openpyxl.comments import Comment

A=json.load(open('/home/claude/rokyta/dist/assets/apartments.json'))
units=[a for a in A['apartments'] if a['kind']=='apartment']
for a in units:
    if a['floor']==2: a['area']=round(a['area']*1.03,1)
units.append({'code':'N.01','floor':2,'type':'3-izbový','area':70.0,'plan':True})
units.append({'code':'3.09','floor':2,'type':'2-izbový','area':42.0,'plan':True})
units.append({'code':'3.10','floor':2,'type':'2-izbový','area':42.0,'plan':True})

F='Arial'
H=Font(name=F,bold=True,color='FFFFFF'); HF=PatternFill('solid',fgColor='2D5A42')
T=Font(name=F,bold=True,size=14); B=Font(name=F,bold=True); N=Font(name=F)
IN=Font(name=F,color='0000FF'); LINK=Font(name=F,color='008000')
Y=PatternFill('solid',fgColor='FFF2B3'); G=PatternFill('solid',fgColor='E8EEE5')
EUR='#,##0 €;(#,##0 €);-'; EUR2='#,##0.00 €'; PCT='0.0%'; M2='#,##0.0'
thin=Side(style='thin',color='D3DBD0')
wb=openpyxl.Workbook()

def sheet(name,title,sub,widths):
    ws=wb.create_sheet(name); ws['A1']=title; ws['A1'].font=T
    ws['A2']=sub; ws['A2'].font=Font(name=F,italic=True,color='56655B')
    for i,w in enumerate(widths,1): ws.column_dimensions[L(i)].width=w
    return ws
def hdr(ws,r,cols):
    for i,c in enumerate(cols,1):
        x=ws.cell(r,i,c); x.font=H; x.fill=HF; x.alignment=Alignment(wrap_text=True,vertical='center')
def setf(c,font=N,fmt=None,fill=None):
    c.font=font
    if fmt: c.number_format=fmt
    if fill: c.fill=fill

# ---------------- Predpoklady
P=sheet('Predpoklady','Predpoklady – apartmány Rokyta (Pezinok)','Žlté bunky sú vstupy – zmeňte ich a celý zošit sa prepočíta. Všetky ceny sú bez DPH okrem predajných cien bytov.',[58,16,90])
hdr(P,4,['Predpoklad','Hodnota','Zdroj / zdôvodnenie'])
pre=[
 ('kupa','Kúpna cena nehnuteľnosti (€)',2100000,EUR,'Zadanie používateľa: cena objektu 2,1 mil. €. Predpoklad: predaj budovy staršej ako 5 rokov je od DPH oslobodený (overiť).'),
 ('zlava2','Ďalšie zníženie všetkých nákladov prerábky (nad rámec prvej zľavy)',0.09,PCT,'Zadanie 2. 12. 2026: znížiť v rozpočte všetky náklady o 9 %. Kúpna cena a právne služby sa nemenia; počíta sa po prvej zľave.'),
 ('zlava','Zľava na vstupné náklady prerábky (všetky položky okrem kúpy)',0.18,PCT,'Zadanie: znížiť vstupnú cenu prerábky o 18 % na všetky položky. Kúpna cena a právne služby sa nemenia.'),
 ('pravne','Právne služby, kataster, due diligence (% z kúpnej ceny)',0.01,PCT,'[E] odhad.'),
 ('hpp','Hrubá podlahová plocha budovy HPP vrátane rozšíreného 3. NP (m²)',3350,M2,'Pôvodných 3 250 m² + ~100 m² rozšírenia 3. NP (po 4,1 m na oboch koncoch, +0,5 m na severe).'),
 ('roz3','Rozšírenie 3. NP – hrubá plocha (m²)',100,M2,'Dĺžka 3. NP 47,4 → 55,7 m (ústup 1 m s balkónom na oboch koncoch), hĺbka 9,3 m.'),
 ('nadst','Nadstavba nad garážou – hrubá plocha (m²)',84,M2,'Pôvodná garáž 10,75 × 7,85 m (súradnice z pôvodného projektu); nový apartmán N.01, v 3D modeli zatiaľ nie je.'),
 ('cena','Základná predajná cena bytu (€/m² s DPH)',4000,EUR,'Novostavby 2-izb. ~50 m² v Pezinku sa v 11/2026 ponúkajú za 4 139–4 480 €/m² (nehnutelnosti.sk). Prestavba staršej budovy a väčšie byty → zvolená nižšia základná cena.'),
 ('park','Predajná garáž (€ bez DPH)',9000,EUR,'Referencia: parkovacie státie v projekte Zelené Nivy, Pezinok, 11/2026, 9 000 € (nehnutelnosti.sk). Cena garáže nie je overená – upraviť podľa ponuky.'),
 ('npark','Počet predajných garáží',30,'0','Garáže v rozsahu podľa modelu (pôvodné parkovanie 22 + 8 miest vo svahu zostáva ako parkovanie).'),
 ('kobka','Pivničná kobka (€ bez DPH)',3000,EUR,'[E] odhad; 30 kobiek v modeli.'),
 ('nkobka','Počet predajných kobiek',30,'0','Model: 30 kobiek (rozšírené o 16 pod dolným trávnikom).'),
 ('dph','Sadzba DPH pri predaji nových bytov',0.23,PCT,'Základná sadzba 23 %; predaj bytu je oslobodený až po 5 rokoch od kolaudácie (slovensko.sk). Investor je platiteľ DPH a DPH zo stavby si odpočíta.'),
 ('proj','Projektová dokumentácia a inžiniering (% zo stavby)',0.07,PCT,'[E] DÚR/DSP/DRS, statika, požiarna ochrana, interiér.'),
 ('dozor','Stavebný dozor a BOZP (% zo stavby)',0.015,PCT,'[E]'),
 ('rez','Rezerva na nepredvídané (% zo stavby, areálu a wellness)',0.10,PCT,'Stav budovy nie je overený prieskumom.'),
 ('posudky','Posudky, zameranie, poplatky, kolaudácia (€)',45000,EUR,'[E] geodet, statik, požiarnik, hygiena, energetický certifikát, správne poplatky.'),
 ('mkt','Marketing a predaj (% z tržieb bez DPH)',0.03,PCT,'[E] realitná kancelária / vlastný predaj, vizualizácie, web.'),
 ('marza','Cieľová marža zo tržieb (pre odporúčaný cenník)',0.12,PCT,'Bežná požiadavka bánk a investorov pri developmente 10–15 % [E].'),
 ('nabytok','Byty sa predávajú zariadené (1 = áno, 0 = nie)',1,'0','Zadanie: štandardný nábytok a vybavenie. Pri 0 sa náklad na nábytok vynechá.'),
 ('vlastne','Vlastné zdroje (% z investície)',0.30,PCT,'Banky pri developerských úveroch bežne požadujú 25–35 % vlastných zdrojov [E].'),
 ('urok','Úroková sadzba developerského úveru (p. a.)',0.055,PCT,'[E] Hypotéky pre domácnosti v 9/2026 priemerne 3,9 % (Finančný kompas / NBS); developerský úver je drahší o ~1,5 p. b.'),
 ('mesiace','Doba výstavby a predaja (mesiace)',30,'0','Projekt 6 m. + stavba 16 m. + dopredaj 8 m. [E]'),
 ('cerpanie','Priemerné čerpanie úveru počas doby (%)',0.55,PCT,'[E] úver sa čerpá postupne a spláca z predajov.'),
 ('poplatok','Poplatky banky (% z úveru)',0.01,PCT,'[E]'),
 ('presale','Predpredaj pred dokončením (% bytov)',0.40,PCT,'[E] s rezervačnou zmluvou.'),
 ('zaloha','Záloha pri zmluve o budúcej kúpnej zmluve (% ceny)',0.20,PCT,'[E] zníži potrebu úveru.'),
]
PR={}
for i,(k,a,b,fmt,c) in enumerate(pre,5):
    P.cell(i,1,a).font=N; x=P.cell(i,2,b); setf(x,IN,fmt,Y); P.cell(i,3,c).font=N
    P.cell(i,3).alignment=Alignment(wrap_text=True)
    PR[k]="Predpoklady!$B$%d"%i
r=len(pre)+6
P.cell(r,1,'Koeficient ceny podľa typu bytu').font=B
hdr(P,r+1,['Typ','Koeficient','Zdôvodnenie'])
coef=[('1-izbový',1.10,'Malé byty majú najvyššiu cenu za m².'),('1-izbový (štúdio)',1.10,''),('2-izbový',1.03,''),('3-izbový',1.00,''),('4-izbový',0.95,'Veľké byty: nižšia cena za m².'),('5-izbový',0.92,'')]
c0=r+2
for i,(t,v,z) in enumerate(coef):
    P.cell(c0+i,1,t).font=N; x=P.cell(c0+i,2,v); setf(x,IN,'0.00',Y); P.cell(c0+i,3,z).font=N
CT="Predpoklady!$A$%d:$A$%d"%(c0,c0+len(coef)-1); CV="Predpoklady!$B$%d:$B$%d"%(c0,c0+len(coef)-1)
r=c0+len(coef)+1
P.cell(r,1,'Koeficient podľa podlažia').font=B; hdr(P,r+1,['Podlažie','Koeficient','Zdôvodnenie'])
fl=[('1. NP',1.00,'Predzáhradky vyrovnávajú prízemie.'),('2. NP',1.00,''),('3. NP',1.05,'Výhľad, terasy, posledné podlažie.')]
f0=r+2
for i,(t,v,z) in enumerate(fl):
    P.cell(f0+i,1,t).font=N; x=P.cell(f0+i,2,v); setf(x,IN,'0.00',Y); P.cell(f0+i,3,z).font=N
FT="Predpoklady!$A$%d:$A$%d"%(f0,f0+2); FV="Predpoklady!$B$%d:$B$%d"%(f0,f0+2)
r=f0+4
P.cell(r,1,'Legenda: modrý text na žltom = vstup na úpravu; čierny = vzorec; zelený = odkaz na iný hárok. [E] = odborný odhad, overiť ponukou dodávateľa.').font=Font(name=F,italic=True)

# ---------------- Byty
Bt=sheet('Byty','Byty – plochy a predajné ceny','Plochy z 3D modelu (výpočet z pôdorysov, ±3 %). N.01 je plánovaná nadstavba nad garážou. Ceny s DPH.',[9,9,20,11,11,10,11,15,16,9,9,22])
hdr(Bt,4,['Byt','Podlažie','Typ','Plocha m²','Koef. typ','Koef. podl.','€/m² s DPH','Cena bytu s DPH','Cena bez DPH','Spálne','Kúpeľne','Poznámka'])
bed={'1-izbový':0,'1-izbový (štúdio)':0,'2-izbový':1,'3-izbový':2,'4-izbový':3,'5-izbový':4}
r0=5
for i,u in enumerate(units):
    r=r0+i; fl_='%d. NP'%(u['floor']+1)
    Bt.cell(r,1,u['code']); Bt.cell(r,2,fl_); Bt.cell(r,3,u['type'])
    x=Bt.cell(r,4,u['area']); setf(x,IN,M2,Y)
    Bt.cell(r,5,'=INDEX(%s,MATCH(C%d,%s,0))'%(CV,r,CT)).number_format='0.00'
    Bt.cell(r,6,'=INDEX(%s,MATCH(B%d,%s,0))'%(FV,r,FT)).number_format='0.00'
    Bt.cell(r,7,'=ROUND(%s*E%d*F%d,-1)'%(PR['cena'],r,r)).number_format=EUR
    Bt.cell(r,8,'=ROUND(D%d*G%d,-2)'%(r,r)).number_format=EUR
    Bt.cell(r,9,'=H%d/(1+%s)'%(r,PR['dph'])).number_format=EUR
    Bt.cell(r,10,bed[u['type']]).font=IN; Bt.cell(r,11,'=IF(J%d>=3,2,1)'%r)
    Bt.cell(r,12,'plánovaná nadstavba nad garážou' if u.get('plan') else '')
    for c in range(1,12):
        if Bt.cell(r,c).font!=IN and c not in (4,10): Bt.cell(r,c).font=N
rN=r0+len(units)-1; rt=rN+1
Bt.cell(rt,1,'Spolu').font=B
for c,f in [(4,M2),(8,EUR),(9,EUR),(11,'0')]:
    x=Bt.cell(rt,c,'=SUM(%s%d:%s%d)'%(L(c),r0,L(c),rN)); setf(x,B,f)
Bt.cell(rt,7,'=H%d/D%d'%(rt,rt)).number_format=EUR
Bt.cell(rt+1,1,'Počet bytov'); Bt.cell(rt+1,4,'=COUNTA(A%d:A%d)'%(r0,rN))
BY=dict(area="Byty!$D$%d"%rt,gross="Byty!$H$%d"%rt,net="Byty!$I$%d"%rt,count="Byty!$D$%d"%(rt+1),baths="Byty!$K$%d"%rt,
        rng_type="Byty!$C$%d:$C$%d"%(r0,rN),rng_bed="Byty!$J$%d:$J$%d"%(r0,rN),rng_bath="Byty!$K$%d:$K$%d"%(r0,rN))
Bt.cell(rt+3,1,'Byt správcu (28,6 m²) a kancelária správcu (22,4 m²) sa nepredávajú – sú spoločným majetkom vlastníkov a slúžia správcovi.').font=Font(name=F,italic=True)

# ---------------- generic item sheet
def items(name,title,sub,rows,src_col=True):
    ws=sheet(name,title,sub,[22,64,9,11,13,15,70])
    hdr(ws,4,['Skupina','Položka','Jedn.','Množstvo','Cena/jedn. € (pred zľavou)','Spolu € bez DPH (po zľave)','Zdôvodnenie / zdroj ceny'])
    for i,(g,it,u,q,p,z) in enumerate(rows,5):
        ws.cell(i,1,g).font=N; ws.cell(i,2,it).font=N; ws.cell(i,3,u).font=N
        x=ws.cell(i,4,q); setf(x,LINK if isinstance(q,str) else IN,'#,##0.0' if not isinstance(q,str) else '#,##0.0',None if isinstance(q,str) else Y)
        y=ws.cell(i,5,p); setf(y,IN,EUR,Y)
        ws.cell(i,6,'=D%d*E%d*(1-%s)*(1-%s)'%(i,i,PR['zlava'],PR['zlava2'])).number_format=EUR
        ws.cell(i,7,z).font=N; ws.cell(i,7).alignment=Alignment(wrap_text=True)
    e=4+len(rows); t=e+1
    ws.cell(t,2,'Spolu (bez DPH)').font=B
    x=ws.cell(t,6,'=SUM(F5:F%d)'%e); setf(x,B,EUR)
    groups=[]
    for g in [r[0] for r in rows]:
        if g not in groups: groups.append(g)
    ws.cell(t+2,2,'Členenie podľa skupín').font=B
    for j,g in enumerate(groups):
        ws.cell(t+3+j,2,g).font=N
        ws.cell(t+3+j,6,'=SUMIF($A$5:$A$%d,B%d,$F$5:$F$%d)'%(e,t+3+j,e)).number_format=EUR
        ws.cell(t+3+j,7,'=F%d/$F$%d'%(t+3+j,t)).number_format=PCT
    return "'%s'!$F$%d"%(name,t)

hpp="=%s"%PR['hpp']; hppall="=%s+%s"%(PR['hpp'],PR['nadst'])
nb="=%s"%BY['count']; nbath="=%s"%BY['baths']; area="=%s"%BY['area']
stavba=[
 ('Príprava a búranie','Zariadenie staveniska, oplotenie, dočasné prípojky, bunky','mes',16,4200,'Stavba 16 mesiacov; ≈ 1,5 % stavby [E].'),
 ('Príprava a búranie','Búranie priečok, podláh, podhľadov a starých rozvodov vrátane odvozu','m² HPP',hpp,32,'Nová dispozícia vychádza z nosných stien; nosné konštrukcie sa nebúrajú.'),
 ('Príprava a búranie','Prieskum a sanácia vlhkosti, plesní a škodlivých látok','súbor',1,25000,'Stav budovy nie je overený.'),
 ('Hrubá stavba','Statické zásahy: nové otvory v nosných stenách s prekladmi','ks',10,5800,'Každý otvor podľa statika [E].'),
 ('Hrubá stavba','Nadstavba 3. NP nad koncovými terasami (nové obvodové steny, strop, strecha)','m²',120,1950,'Rozšírenie apartmánov 3.01 a 3.03 podľa 3D modelu; cena ako v rozpočte Senior centra [E].'),
 ('Hrubá stavba','Nadstavba nad garážou – nový apartmán N.01 (hrubá stavba, obálka, strecha)','m²','=%s'%PR['nadst'],1950,'Zarovnanie s nadstavenou budovou; garáž zostáva.'),
 ('Hrubá stavba','Nové priečky a medzibytové steny s akustikou (Rw ≥ 52 dB)','m²',1500,75,'Medzibytové steny podľa STN 73 0532 [E].'),
 ('Hrubá stavba','Rozšírenie 3. NP na oboch koncoch – 2 nové byty (hrubá stavba, obálka, strecha)','m²','=%s'%PR['roz3'],1950,'Nadstavba/prístavba na pôvodnej nosnej konštrukcii.'),
 ('Hrubá stavba','Požiarne deliace konštrukcie a úpravy únikových ciest','m² HPP',hppall,12,'Bytový dom – požiarne úseky byt/chodba [E].'),
 ('Hrubá stavba','Vstupné bezpečnostné bytové dvere EI 30, bezpečnostná trieda 3','ks',nb,1150,'[E]'),
 ('Hrubá stavba','Interiérové dvere so zárubňou a kovaním','ks',130,420,'≈ 5 dverí na byt [E].'),
 ('Obálka','Okná a balkónové dvere – výmena, 3-sklo, vonkajšie žalúzie','m²',420,560,'Predaj nových bytov – výmena väčšiny okien [E].'),
 ('Obálka','Zateplenie ETICS a nová fasáda','m²',1400,85,'Energetická trieda A0 pre predaj; ceny ETICS 51–80 €/m² podľa výkazov v CRZ (2023) + lešenie [E].'),
 ('Obálka','Plochá strecha: hydroizolácia a tepelná izolácia (pod FV)','m²',1100,92,'Nová vrstva pod fotovoltiku.'),
 ('Obálka','Klampiarske konštrukcie, odvodnenie, atiky','súbor',1,24000,''),
 ('Obálka','Terasy a balkóny: hydroizolácia, dlažba, zábradlia','m²',260,210,'Terasy 2. a 3. NP [E].'),
 ('Zdravotechnika','Kúpeľne v bytoch (obklady, sprcha/vaňa, WC, umývadlo, batérie)','ks',nbath,8500,'Štandardná rekonštrukcia kúpeľne ~5 m²: 7 000–12 000 € (SITA, 2026).'),
 ('Zdravotechnika','ZTI: rozvody vody, kanalizácia, stúpačky, vodomery bytov','m² HPP',hppall,70,'[E]'),
 ('Vykurovanie a vetranie','Tepelné čerpadlá (kaskáda ≈ 150 kW), akumulácia, merače tepla','súbor',1,150000,'[E]'),
 ('Vykurovanie a vetranie','Podlahové vykurovanie a rozvody','m²',area,75,'[E]'),
 ('Vykurovanie a vetranie','Rekuperácia v bytoch (decentrálna/centrálna jednotka)','ks',nb,4800,'[E]'),
 ('Elektro a slaboprúd','Silnoprúd, osvetlenie, rozvádzače, merania bytov','m² HPP',hppall,85,'[E]'),
 ('Elektro a slaboprúd','Slaboprúd: videovrátnik, dátová sieť, EPS spoločných priestorov, kamery','m² HPP',hppall,30,'[E]'),
 ('Elektro a slaboprúd','Nová prípojka a zvýšenie rezervovaného príkonu, bleskozvod','súbor',1,42000,'TČ, wellness, bazén, nabíjačky áut [E].'),
 ('Doprava','Osobný výťah, 3 stanice, v existujúcej šachte','ks',1,75000,'[E] ponuky Schindler/KONE/Otis.'),
 ('Povrchy','Podlahy v bytoch (vinyl/drevo, dlažba v predsieni)','m²',area,48,'[E]'),
 ('Povrchy','Maľby, štuky, sadrokartónové podhľady','m² HPP',hppall,28,'[E]'),
 ('Spoločné priestory','Chodby, schodisko, vstupné haly A–C, poštové schránky, orientačný systém','m²',420,160,'[E]'),
 ('Spoločné priestory','Pivničné kobky (30 ks): dvere, police, osvetlenie, vetranie','ks','=%s'%PR['nkobka'],950,'Model: 30 kobiek.'),
 ('Spoločné priestory','Byt a kancelária správcu (dokončenie a zariadenie)','súbor',1,30000,'Kancelária pre 8 osôb 22,4 m², byt 28,6 m².'),
 ('Spoločné priestory','Vinotéka a cigarový salónik v pivnici pod garážou','súbor',1,45000,'Podľa 3D modelu; spoločný priestor vlastníkov [E].'),
]
S_TOT=items('Stavba','Prestavba budovy – detailný rozpočet (bez DPH)','Množstvo × jednotková cena. Žlté bunky sú vstupy, zelené odkazy berú množstvá z hárkov Predpoklady a Byty.',stavba)

well=[
 ('Vonkajší bazén','Železobetónová vaňa 20 × 4 m (80 m² hladiny), zemné práce, hydroizolácia','m²',80,1500,'Bazén pri všetkých modeloch vonku, ako pri apartmánoch; jednotková cena ako v rozpočte Senior centra [E].'),
 ('Vonkajší bazén','PVC fólia/obklad, prelivový žľab, schody','m²',80,720,'[E]'),
 ('Vonkajší bazén','Technológia: filtrácia, čerpadlá, UV + soľ, automatika','súbor',1,48000,'[E]'),
 ('Vonkajší bazén','Ohrev vody tepelným čerpadlom ≈ 30 kW','súbor',1,28000,'[E]'),
 ('Vonkajší bazén','Teleskopické zastrešenie 20 × 4 m','súbor',1,65000,'Model: zasúvacie zastrešenie [E] – ponuky výrobcov zastrešení.'),
 ('Vonkajší bazén','Terasa s ležadlami, sprcha, osvetlenie','m²',200,125,'[E]'),
 ('Fitness a wellness','Fínska sauna 6 osôb (kabína, kachle, ovládanie) – komerčná','ks',1,15000,'Domáce kabíny Harvia stoja 3 190–10 380 € (Harvia e-shop, 2026); komerčná prevádzka a montáž → vyššia cena.'),
 ('Fitness a wellness','Druhá sauna – parná alebo bio sauna 4 osoby','ks',1,18000,'Zadanie: dve sauny [E].'),
 ('Fitness a wellness','Posilňovňa: kardio (2 bežecké pásy, rotoped, veslo), multifunkčná veža, lavice, činky','súbor',1,38000,'[E] komerčné zariadenie.'),
 ('Fitness a wellness','Malá telocvičňa: športová podlaha, zrkadlová stena, ozvučenie, náradie','m²',60,280,'[E]'),
 ('Fitness a wellness','Vzduchotechnika s odvlhčením pre wellness','súbor',1,30000,'[E]'),
 ('Fitness a wellness','Šatne, sprchy, WC, odpočívareň','súbor',1,25000,'[E]'),
 ('Fitness a wellness','Altánok s posedením a osvetlením','ks',1,18000,'Model: altánok v záhrade [E].'),
]
W_TOT=items('Bazén a wellness','Vonkajší bazén, fitness a wellness (bez DPH)','Fit priestor: dve sauny, malá telocvičňa a posilňovňa (zadanie). Bazén je vonku.',well)

ext=[
 ('Komunikácie','Oprava cesty a predĺženie až po okraj pozemku k žumpe (prístup fekálneho vozidla)','m',60,180,'Požiadavka: cesta až po okraj, kde je žumpa [E].'),
 ('Komunikácie','Žumpa – revízia, skúška tesnosti, prípadná obnova','súbor',1,15000,'[E] stav neznámy.'),
 ('Komunikácie','Oprava zapusteného parkoviska 22 + 8 miest a príjazdu ku garáži','súbor',1,45000,'Parkovanie ostáva podľa pôvodného projektu.'),
 ('Komunikácie','Nabíjačky elektromobilov (6 ks, príprava pre všetky)','ks',6,1800,'[E]'),
 ('Záhrady','Predzáhradky bytov na prízemí: drevená terasa, živý plot, bránka','m²',300,95,'Model: predzáhradky 3,5–5 m [E].'),
 ('Záhrady','Sadové úpravy, stromy, trávnik, závlaha','súbor',1,30000,'[E]'),
 ('Areál','Oplotenie, brány, areálové osvetlenie, kamery','súbor',1,38000,'[E]'),
 ('Areál','Kontajnerové stojisko, stojany na bicykle','súbor',1,8000,'[E]'),
 ('Fotovoltika','FV elektráreň 49,9 kWp na streche (pod hranicou 50 kW – bez spotrebnej dane z vlastnej spotreby)','kWp',49.9,1100,'Slovenský inštalatér: 1 050–1 200 €/kWp na kľúč (gramwzielone.pl, 2026). Do 50 kW vrátane je elektrina od spotrebnej dane oslobodená (Startitup).'),
 ('Fotovoltika','Statický posudok strechy, pripojenie do siete, revízie','súbor',1,12000,'[E]'),
]
E_TOT=items('Areál a FV','Vonkajšie úpravy a fotovoltika (bez DPH)','Areál, cesta po okraj k žumpe, predzáhradky, parkovanie, FV na všetkých strechách.',ext)

# ---------------- Vybavenie
V=sheet('Vybavenie','Štandardný nábytok a vybavenie bytov','Byty sa predávajú zariadené v štandarde (úroveň IKEA/Möbelix). Počet kusov podľa počtu spální a kúpeľní z hárka Byty. Ceny bez DPH.',[52,13,14,14,16,60])
hdr(V,4,['Položka','Cena/ks € (pred zľavou)','Počet na byt','Počet spolu','Spolu € bez DPH (po zľave)','Zdroj / poznámka'])
cat=[
 ('Kuchynská linka so spotrebičmi (rúra, varná doska, digestor, chladnička, umývačka), montáž',5200,'=1','IKEA METOD: kompletné zostavy 4 306–7 141 € (ikea.com/be, 2026); montáž ~115 €/bm.'),
 ('Jedálenský stôl a 4 stoličky',600,'=1','[E]'),
 ('Pohovka (v 1-izbovom rozkladacia)',950,'=1','[E]'),
 ('Manželská posteľ 160 × 200 s matracom a roštom','= 1',None,''),
]
cat=[
 ('Kuchynská linka so spotrebičmi (rúra, varná doska, digestor, chladnička, umývačka), montáž',5200,'n','IKEA METOD: kompletné zostavy 4 306–7 141 € (ikea.com/be, 2026); montáž 90–115 €/bm (ikea.com/si).'),
 ('Jedálenský stôl a 4 stoličky',600,'n','[E]'),
 ('Pohovka (v 1-izbových bytoch rozkladacia)',950,'n','[E]'),
 ('Manželská posteľ 160 × 200 s matracom a roštom',900,'master','1 v každom byte so spálňou [E].'),
 ('Jednolôžková posteľ 90 × 200 s matracom',420,'kids','Ostatné spálne [E].'),
 ('Šatníková skriňa (PAX), vrátane vnútorného vybavenia',1100,'beds_or1','1 na spálňu, v 1-izb. 1 [E].'),
 ('Nočné stolíky (pár)',180,'beds','[E]'),
 ('Predsieňová zostava (vešiak, botník, zrkadlo)',450,'n','[E]'),
 ('TV stolík a police',350,'n','[E]'),
 ('Svietidlá (stropné a stolové) – sada na byt',90,'rooms','Počet = spálne + 3 (obývačka, predsieň, kúpeľňa) [E].'),
 ('Žalúzie/závesy – na okno',160,'rooms','[E]'),
 ('Kúpeľňový nábytok (skrinka, zrkadlo, doplnky)',400,'baths','[E]'),
 ('Práčka so sušičkou',650,'n','[E]'),
 ('Doprava, montáž, upratanie',0,'pct','10 % zo súčtu nábytku [E].'),
]
t_ = BY['rng_type']; bd=BY['rng_bed']; bt=BY['rng_bath']
qty={'n':'=%s'%BY['count'],'master':'=COUNTIF(%s,">0")'%bd,'kids':'=SUMIF(%s,">1")-COUNTIF(%s,">1")'%(bd,bd),
     'beds_or1':'=SUMIF(%s,">0")+COUNTIF(%s,0)'%(bd,bd),'beds':'=SUM(%s)'%bd,'rooms':'=SUM(%s)+3*%s'%(bd,BY['count']),'baths':'=SUM(%s)'%bt}
for i,(it,p,k,z) in enumerate(cat,5):
    V.cell(i,1,it).font=N
    if k=='pct':
        V.cell(i,2,0.10).number_format=PCT; V.cell(i,2).font=IN; V.cell(i,2).fill=Y
        V.cell(i,5,'=B%d*SUM(E5:E%d)'%(i,i-1)).number_format=EUR
    else:
        x=V.cell(i,2,p); setf(x,IN,EUR,Y)
        V.cell(i,4,qty[k]).font=LINK
        V.cell(i,3,'=D%d/%s'%(i,BY['count'])).number_format='0.0'
        V.cell(i,5,'=B%d*D%d*(1-%s)*(1-%s)'%(i,i,PR['zlava'],PR['zlava2'])).number_format=EUR
    V.cell(i,6,z).font=N
e=4+len(cat); t=e+1
V.cell(t,1,'Spolu (bez DPH)').font=B; x=V.cell(t,5,'=SUM(E5:E%d)'%e); setf(x,B,EUR)
V.cell(t+1,1,'Priemer na byt').font=N; V.cell(t+1,5,'=E%d/%s'%(t,BY['count'])).number_format=EUR
V_TOT="Vybavenie!$E$%d"%t

# ---------------- Súhrn
Sm=wb['Sheet']; Sm.title='Súhrn'; wb.move_sheet('Súhrn',-(len(wb.sheetnames)-1))
Sm['A1']='Apartmány Rokyta – súhrn rozpočtu, financovania a výnosnosti'; Sm['A1'].font=T
Sm['A2']='Všetko bez DPH, ak nie je uvedené inak. Vstupy sú v hárku Predpoklady (žlté bunky). Stav 30. 11. 2026, odhady ±20 %.'; Sm['A2'].font=Font(name=F,italic=True,color='56655B')
for c,w in zip('ABCD',[62,18,12,70]): Sm.column_dimensions[c].width=w
rows=[
 ('INVESTÍCIA',None,None,'h'),
 ('Kúpa nehnuteľnosti','=%s'%PR['kupa'],'',''),
 ('Právne služby a kataster','=%s*%s'%(PR['kupa'],PR['pravne']),'',''),
 ('Prestavba budovy (hárok Stavba)','=%s'%S_TOT,'',''),
 ('Vonkajší bazén, fitness a wellness','=%s'%W_TOT,'',''),
 ('Areál, cesta k žumpe a fotovoltika','=%s'%E_TOT,'',''),
 ('Projekt a inžiniering','=(B6+B7+B8)*%s'%PR['proj'],'',''),
 ('Stavebný dozor a BOZP','=(B6+B7+B8)*%s'%PR['dozor'],'',''),
 ('Rezerva','=(B6+B7+B8)*%s'%PR['rez'],'',''),
 ('Posudky, poplatky, kolaudácia','=%s*(1-%s)*(1-%s)'%(PR['posudky'],PR['zlava'],PR['zlava2']),'',''),
 ('Štandardný nábytok a vybavenie bytov','=%s*%s'%(V_TOT,PR['nabytok']),'',''),
 ('Marketing a predaj','=B26*%s'%PR['mkt'],'',''),
 ('Investícia bez financovania','=SUM(B4:B14)','','t'),
 ('FINANCOVANIE',None,None,'h'),
 ('Vlastné zdroje','=B15*%s'%PR['vlastne'],'',''),
 ('Zálohy kupujúcich z predpredaja','=B24*%s*%s'%(PR['presale'],PR['zaloha']),'','Zálohy sú s DPH; zjednodušene sa započítavajú celé.'),
 ('Developerský úver (zvyšok)','=MAX(0,B15-B17-B18)','',''),
 ('Úroky z úveru','=B19*%s*%s/12*%s'%(PR['urok'],PR['mesiace'],PR['cerpanie']),'',''),
 ('Poplatky banky','=B19*%s'%PR['poplatok'],'',''),
 ('Investícia celkom vrátane financovania','=B15+B20+B21','','t'),
 ('TRŽBY',None,None,'h'),
 ('Predaj bytov s DPH (predajná cena)','=%s'%BY['gross'],'',''),
 ('Garáže a pivničné kobky bez DPH','=%s*%s+%s*%s'%(PR['park'],PR['npark'],PR['kobka'],PR['nkobka']),'',''),
 ('Tržby bez DPH (byty + garáže a kobky)','=B24/(1+%s)+B25'%PR['dph'],'',''),
 ('VÝSLEDOK',None,None,'h'),
 ('Zisk pred daňou','=B26-B22','',''),
 ('Marža zo tržieb','=IF(B26=0,0,B28/B26)','',''),
 ('Návratnosť vlastných zdrojov (za celý projekt)','=IF(B17=0,0,B28/B17)','',''),
 ('Bod zvratu – potrebná priemerná cena bytu s DPH (€/m²)','=((B22-B14)/(1-%s)-B25)*(1+%s)/%s'%(PR['mkt'],PR['dph'],BY['area']),'','Zisk = 0; marketing sa prepočíta s cenou. Úroky sú pri bode zvratu zjednodušene nemenné.'),
 ('Odporúčaná priemerná cena s DPH pre cieľovú maržu (€/m²)','=((B22-B14)/(1-%s-%s)-B25)*(1+%s)/%s'%(PR['mkt'],PR['marza'],PR['dph'],BY['area']),'','Cenník pre maržu z hárka Predpoklady.'),
 ('Priemerná predajná cena bytu s DPH (€/m²)','=%s/%s'%(BY['gross'],BY['area']),'',''),
 ('Investícia na m² predajnej plochy bytov','=B22/%s'%BY['area'],'',''),
]
for i,(a,b,c,k) in enumerate(rows,3):
    Sm.cell(i,1,a).font=B if k in('h','t') else N
    if k=='h': 
        for cc in range(1,5): Sm.cell(i,cc).fill=G
    if b is not None:
        x=Sm.cell(i,2,b); x.font=B if k=='t' else N; x.number_format=EUR
    if c: Sm.cell(i,4,c).font=N
    if k!='h' and k!='t' and a and isinstance(b,str) and '!' in b and b.count('!')==1 and b.startswith('=') and '*' not in b and '+' not in b: Sm.cell(i,2).font=LINK
    if rows[i-3][3]=='' and i-3< len(rows) and rows[i-3][2]: pass
    if c=='' and k=='' and a and len(rows[i-3])>3: pass
for i,(a,b,c,k) in enumerate(rows,3):
    if c: Sm.cell(i,4,c)
Sm['B29'].number_format=PCT; Sm['B30'].number_format=PCT
# komentáre
Sm['C3']=''
Sm.cell(16,4,'Štruktúra je modelová; developerský úver vyžaduje predpredaj a zabezpečenie nehnuteľnosťou.').font=N
# Citlivosť
r=37
Sm.cell(r,1,'Citlivosť zisku (pred daňou)').font=B
hdr(Sm,r+1,['Scenár','Zisk €','','Popis'])
sc=[('Ceny bytov −10 %','=B28-0.1*B24/(1+%s)'%PR['dph'],'Pomalší trh alebo nižšia cena za prestavbu staršej budovy.'),
    ('Ceny bytov +10 %','=B28+0.1*B24/(1+%s)'%PR['dph'],'Prémia za lesné prostredie, wellness a bazén.'),
    ('Náklady stavby, areálu a wellness +15 %','=B28-0.15*(B6+B7+B8)*(1+%s+%s+%s)'%(PR['proj'],PR['dozor'],PR['rez']),'Horší stav budovy po prieskume.'),
    ('Kúpna cena −10 % (2,1 → 1,89 mil. €)','=B28+0.1*B4*(1+%s)'%PR['pravne'],'Vyjednávanie o cene.')]
for j,(a,f,z) in enumerate(sc):
    Sm.cell(r+2+j,1,a).font=N; Sm.cell(r+2+j,2,f).number_format=EUR; Sm.cell(r+2+j,4,z).font=N
r=r+7
Sm.cell(r,1,'Odporúčané financovanie').font=B
txt=['1. Vlastné zdroje 30 % investície (vrátane kúpy) – banka ich pri developerskom úvere vyžaduje ako prvé čerpanie.',
 '2. Developerský úver (Tatra banka, SLSP, VÚB, ČSOB, Prima banka – ponuky porovnať) zabezpečený nehnuteľnosťou, čerpaný podľa postupu stavby.',
 '3. Predpredaj 40 % bytov so zálohou 20 % pred dokončením – podmienka väčšiny bánk a zníženie úrokov; zálohy na viazanom účte.',
 '4. Splácanie úveru z predaja bytov (každý predaj znižuje istinu), dopredaj do 8 mesiacov po kolaudácii.',
 '5. Fotovoltika do 50 kW: bez spotrebnej dane; preveriť program Zelená podnikom / modernizačný fond.',
 'Byty sa predávajú s DPH 23 %; investor je platiteľ DPH a DPH z nákladov si odpočíta – preto je rozpočet bez DPH.']
for j,t_ in enumerate(txt): Sm.cell(r+1+j,1,t_).font=N

# ---------------- Dodávatelia
D=sheet('Dodávatelia','Navrhovaní dodávatelia a overené cenové referencie','Mená sú kandidáti na oslovenie, nie odporúčanie. Každý balík: 3 ponuky na rovnakú špecifikáciu. Ceny overené 30. 11. 2026 z verejných zdrojov.',[30,46,52,46,44])
hdr(D,4,['Balík','Kandidáti na oslovenie','Overená cenová referencia','Zdroj','Použité v rozpočte'])
dd=[
 ('Generálny dodávateľ prestavby','Regionálne stavebné firmy BA kraja s referenciami rekonštrukcií bytových domov; overiť v CRZ/ÚVO a ORSR','Kompletná rekonštrukcia bytu 1 000–1 200 €/m², projekt 80–100 €/m²','Tatra banka, Rekonštrukcia bytu (2025)','Hárok Stavba (≈ 1 000 €/m² HPP)'),
 ('Kúpeľne','Generálny dodávateľ alebo samostatný obkladač/inštalatér','Štandardná kúpeľňa ~5 m²: 7 000–12 000 €','SITA, Koľko stojí rekonštrukcia kúpeľne v roku 2026','8 500 €/kúpeľňa'),
 ('Kuchyne a nábytok','IKEA Bratislava (IKEA for Business), Möbelix, Asko, lokálni stolári','Kuchyne METOD 4 306–7 141 € (zostavy); montáž 90–115 €/bm','ikea.com/be – What is the price of an IKEA kitchen; ikea.com/si – kuchynské služby','5 200 €/kuchyňa; nábytok hárok Vybavenie'),
 ('Sauny','Harvia (cez autorizovaných predajcov), Klafs, slovenskí výrobcovia sáun','Kabíny Harvia Domo/Kammi od 3 190 €, Urban White Medium 10 380 € (odporúčaná cena)','shop.harvia.com (2026)','15 000 € a 18 000 € (komerčné)'),
 ('Fotovoltika','LH Energy / Zelenapredom.sk, SPP – fotovoltika pre firmy, regionálni inštalatéri','1 050–1 200 €/kWp na kľúč (slovenský inštalatér)','gramwzielone.pl – inzercia montážnej firmy zo SR (2026)','1 100 €/kWp, 49,9 kWp'),
 ('Výťah','Schindler, KONE, Otis, TK Elevator','Ponuka dodávky + 10 rokov servisu','—','75 000 € [E]'),
 ('Tepelné čerpadlá a VZT','Viessmann, Vaillant, Daikin, Stiebel Eltron – certifikovaní inštalatéri','Ponuka podľa projektu','—','150 000 € + rozvody [E]'),
 ('Bazén a zastrešenie','Bazénové firmy BA kraja (napr. dodávateľ rekonštrukcie kúpaliska v Pezinku – overiť v CRZ), výrobcovia teleskopických zastrešení','Rekonštrukcia letného kúpaliska Pezinok – zmluva v CRZ','crz.gov.sk','Hárok Bazén a wellness [E]'),
 ('Financovanie','Tatra banka, Slovenská sporiteľňa, VÚB, ČSOB, Prima banka (pobočka Pezinok)','Priemerná sadzba nových hypoték 3,9 % (9/2026)','Finančný kompas / NBS','Developerský úver 5,5 % [E]'),
 ('Predaj','Realitné kancelárie s novostavbami v Pezinku alebo vlastný predaj','Novostavby Pezinok 4 139–4 480 €/m²; garáž referencia 9 000 € (parkovacie státie)','nehnutelnosti.sk – ponuky 11/2026','4 000 €/m² základ'),
]
for i,row in enumerate(dd,5):
    for j,v in enumerate(row,1):
        c=D.cell(i,j,v); c.font=N; c.alignment=Alignment(wrap_text=True,vertical='top')
r=6+len(dd)
D.cell(r,1,'Zdroje (URL)').font=B
urls=['https://www.nehnutelnosti.sk/vysledky/byty/pezinok/predaj','https://www.slovensko.sk/sk/zivotne-situacie/zivotna-situacia/_dan-z-pridanej-hodnoty1/',
'https://www.tatrabanka.sk/sk/zivotne-momenty/rekonstrukcia-bytivania','https://sita.sk/byvaniehrou/kolko-stoji-rekonstrukcia-kupelne-v-roku-2026-prehlad-cien-pre-lacnu-strednu-a-luxusnu-verziu/',
'https://www.ikea.com/be/en/rooms/kitchen/what-is-the-price-of-an-ikea-kitchen-pub811bafe0','https://shop.harvia.com/en-de/product/DOMO-L/domo-large',
'https://www.gramwzielone.pl/baza-firm/fotowoltaika/20122965/tomsa-marek-montaze-fve','https://www.startitup.sk/fotovoltika-ako-zdroj-komplikacii-pre-slovenskych-podnikatelov-dan-mozes-platit-aj-z-elektriny-ktoru-nespotrebujes/',
'https://www.financnykompas.sk/clanok/drahsie-hypoteky-kupujucich-neodradili.-ceny-byvania-na-slovensku-medzirocne-vzrastli-takmer-o-11']
urls[2]='https://www.tatrabanka.sk/sk/zivotne-momenty/rekonstrukcia-byvania'
for j,u in enumerate(urls): D.cell(r+1+j,1,u).font=N

for ws in wb:
    ws.freeze_panes='A5' if ws.title!='Súhrn' else 'A3'
    for row in ws.iter_rows():
        for c in row:
            if c.font and c.font.name!=F: c.font=Font(name=F,bold=c.font.bold,italic=c.font.italic,color=c.font.color,size=c.font.size)
wb.save('/home/claude/budget/Rokyta_Apartmany_rozpocet.xlsx'); print('saved')
