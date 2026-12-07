# Rozpočet apartmánov Rokyta podľa novej dispozície (7. 12. 2026): dve varianty, predajná cena s podielom na spoločných priestoroch.
import json, openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Side, Border
from openpyxl.utils import get_column_letter as COL

PS=json.load(open('/home/claude/plan-summary.json'))
OUT='/home/claude/budget/Rokyta_Apartmany_rozpocet.xlsx'
units=PS['units']
for u in units:
    if u['code'] in ('1.01','1.02'): u['terrace']=13.1      # terasa pred bytmi pri bývalom bazéne
def count(u,pred): return sum(1 for r in u['rooms'] if pred(r['name']))
for u in units:
    u['beds']=count(u,lambda n:n in('Spálňa','Izba','Pracovňa','Spací kút'))
    u['baths']=max(1,count(u,lambda n:n.startswith('Kúpeľňa')))
    if u['code'] in('1.01','1.02'): u['beds']=1
    if u['code'].startswith('N.'): u['beds']=0
FLOOR=['1. NP','2. NP','3. NP']

common=[(FLOOR[c['f']],c['name'],c['area']) for c in PS['common']]
common+=[('1. NP','Fitness: posilňovňa',25.2),('1. NP','Fínska sauna',6.0),('1. NP','Parná sauna',3.9),('1. NP','Sprchy a šatňa wellness',12.4),
 ('1. NP','Malá telocvičňa (bývalá hala 1.24)',28.3),('1. NP','Recepcia wellness / sklad',5.6),
 ('Pivnica','Spoločenská vínna pivnica – salónik',37.0),('Pivnica','Vínny sklad',13.6),('Pivnica','WC pri pivnici',5.4),('Pivnica','Schodisko do pivnice',4.7),
 ('2. NP','Byt správcu (bývalá garáž)',28.6),('2. NP','Kancelária správcu',22.4),('2. NP','Vstupná hala správcu a schodisko k N.01/N.02',16.4),
 ('4. NP','Technická miestnosť (tepelné čerpadlá – hydraulika, zásobníky, rozvádzač FV)',65.0)]

F='Arial'
H=Font(name=F,bold=True,color='FFFFFF'); HF=PatternFill('solid',fgColor='2D5A42')
T=Font(name=F,bold=True,size=14); B=Font(name=F,bold=True); N=Font(name=F); I=Font(name=F,italic=True,color='56655B')
IN=Font(name=F,color='0000FF'); LK=Font(name=F,color='008000')
Y=PatternFill('solid',fgColor='FFF2B3'); G=PatternFill('solid',fgColor='E8EEE5')
EUR='#,##0 €;(#,##0 €);-'; PCT='0.0%'; M2='#,##0.0'; INT='0'
wb=openpyxl.Workbook(); wb.remove(wb.active)
def sheet(name,title,sub,widths):
    ws=wb.create_sheet(name); ws['A1']=title; ws['A1'].font=T; ws['A2']=sub; ws['A2'].font=I
    for i,w in enumerate(widths,1): ws.column_dimensions[COL(i)].width=w
    return ws
def hdr(ws,r,cols):
    for i,c in enumerate(cols,1):
        x=ws.cell(r,i,c); x.font=H; x.fill=HF; x.alignment=Alignment(wrap_text=True,vertical='center')
def put(ws,r,c,v,font=N,fmt=None,fill=None,wrap=False):
    x=ws.cell(r,c,v); x.font=font
    if fmt: x.number_format=fmt
    if fill: x.fill=fill
    if wrap: x.alignment=Alignment(wrap_text=True,vertical='top')
    return x

# ---------------- Súhrn (vytvorí sa prvý, vyplní sa na konci)
S=sheet('Súhrn','Apartmány Rokyta – súhrn rozpočtu, financovania a výnosnosti','Všetko bez DPH, ak nie je uvedené inak. Vstupy sú žlté v hárku Predpoklady. Ceny sú aktuálne, bez zliav.',[58,20,20,70])

# ---------------- Predpoklady
P=sheet('Predpoklady','Predpoklady – apartmány Rokyta','Žlté bunky sú vstupy – zmeňte ich a celý zošit sa prepočíta. Ceny bez DPH okrem predajných cien bytov.',[62,16,92])
hdr(P,4,['Predpoklad','Hodnota','Zdroj / zdôvodnenie'])
pre=[
 ('kupa','Kúpna cena nehnuteľnosti (€)',2100000,EUR,'Zadanie: cena objektu 2,1 mil. €. Predaj budovy staršej ako 5 rokov je od DPH oslobodený (overiť).'),
 ('pravne','Právne služby, kataster, due diligence (% z kúpnej ceny)',0.01,PCT,'[E] odhad.'),
 ('cenaA','Predajná cena bytu – varianta A bez vnútorného zariadenia (€/m² s DPH)',3500,EUR,'Zadanie 7. 12. 2026: zatiaľ 3 500 €/m². Cena sa násobí predajnou plochou (byt + podiel na spoločných priestoroch + terasy podľa koeficientu).'),
 ('cenaB','Predajná cena bytu – varianta B v štandarde, zariadený (€/m² s DPH)',3500,EUR,'Zadanie: zatiaľ 3 500 €/m², rovnako ako A. Zariadený byt sa dá predávať drahšie – cenu tu upravte.'),
 ('podiel','Započítať podiel na spoločných priestoroch do predajnej plochy (1 = áno, 0 = nie)',1,INT,'Zadanie: podiel na spoločných priestoroch treba zarátať. Rozpočítava sa pomerom plochy bytu (hárok Spoločné priestory).'),
 ('kter','Koeficient ceny terás a balkónov (podiel z ceny m²)',0.25,PCT,'Bežná prax 25–50 % ceny m² bytu. Ak sa terasy nemajú započítať, nastavte 0 %.'),
 ('garaz','Predajná cena garáže (€ bez DPH)',25000,EUR,'Zadanie 7. 12. 2026.'),
 ('ngaraz','Počet garáží na predaj',30,INT,'Garáže vo svahu podľa modelu.'),
 ('kobka','Predajná cena pivničnej kobky (€ bez DPH)',10000,EUR,'Zadanie 7. 12. 2026.'),
 ('nkobka','Počet kobiek na predaj',40,INT,'Spočítané v modeli: rad 1–14 pod východnou záhradou, rad 15–24 pri západnom trávniku, 25–40 pod zarovnaným trávnikom na východe.'),
 ('dph','Sadzba DPH pri predaji bytov',0.23,PCT,'Základná sadzba 23 %; investor je platiteľ DPH a DPH zo stavby si odpočíta.'),
 ('hpp','Hrubá podlahová plocha HPP podľa skutočných obvodových múrov (m²)',3007,M2,'1. NP 786 + 2. NP 1 109 + 3. NP 1 031 + 4. NP 82 m² (bez zasypaného 1. NP zadného krídla). Predchádzajúci rozpočet rátal 3 552 m² z obrysu dosiek.'),
 ('nadst3','Nadstavba 3. NP – nová hrubá plocha (m²)',139,M2,'3. NP krídla po novom 54,0 × 9,8 m = 528 m² oproti pôvodným 389 m²; terasy 1,8 m na juhu, východe a západe ostávajú.'),
 ('nadstG','Nadstavba nad garážou – byty N.01 a N.02 (m²)',90,M2,'Garáž 10,75 × 8,33 m.'),
 ('terasy','Terasy 3. NP a pavlače (m²)',268,M2,'Terasy a severná pavlač 3. NP 211 m² + pavlač 2. NP 57 m².'),
 ('okna','Okná a balkónové dvere (m²)',403,M2,'Súčet otvorov v 3D modeli.'),
 ('fv','Fotovoltika na všetkých strechách (kWp)',155,M2,'345 panelov po 0,45 kWp: krídlo 174, zadné krídlo 99, nad garážou 25, technické podlažie 20, strecha kobiek 15–24 27.'),
 ('bat','Batériové úložisko (kWh)',200,INT,'V objekte bývalej plynovej nádrže na východe areálu.'),
 ('proj','Projektová dokumentácia a inžiniering (% zo stavby a areálu)',0.07,PCT,'[E] DÚR/DSP/DRS, statika, požiarna ochrana, interiér.'),
 ('dozor','Stavebný dozor a BOZP (% zo stavby a areálu)',0.015,PCT,'[E]'),
 ('rez','Rezerva na nepredvídané (% zo stavby a areálu)',0.10,PCT,'Stav budovy nie je overený prieskumom.'),
 ('posudky','Posudky, zameranie, poplatky, kolaudácia (€)',45000,EUR,'[E] geodet, statik, požiarnik, hygiena, energetický certifikát.'),
 ('mkt','Marketing a predaj (% z tržieb bez DPH)',0.03,PCT,'[E]'),
 ('marza','Cieľová marža zo tržieb',0.12,PCT,'Bežná požiadavka bánk 10–15 % [E].'),
 ('vlastne','Vlastné zdroje (% z investície)',0.30,PCT,'Banky bežne požadujú 25–35 % [E].'),
 ('urok','Úroková sadzba developerského úveru (p. a.)',0.055,PCT,'[E]'),
 ('mesiace','Doba výstavby a predaja (mesiace)',30,INT,'Projekt 6 m. + stavba 16 m. + dopredaj 8 m. [E]'),
 ('cerpanie','Priemerné čerpanie úveru počas doby',0.55,PCT,'[E]'),
 ('poplatok','Poplatky banky (% z úveru)',0.01,PCT,'[E]'),
 ('presale','Predpredaj pred dokončením (% bytov)',0.40,PCT,'[E]'),
 ('zaloha','Záloha pri zmluve o budúcej kúpnej zmluve (% ceny)',0.20,PCT,'[E]'),
]
PR={}
for i,(k,a,b,fmt,c) in enumerate(pre,5):
    put(P,i,1,a); put(P,i,2,b,IN,fmt,Y); put(P,i,3,c,wrap=True); PR[k]="Predpoklady!$B$%d"%i
put(P,len(pre)+6,1,'Legenda: modrý text na žltom = vstup; čierny = vzorec; zelený = odkaz na iný hárok. [E] = odhad.',I)

# ---------------- Spoločné priestory
C=sheet('Spoločné priestory','Spoločné priestory domu','Plochy z 3D modelu (čisté). Rozpočítavajú sa do predajnej plochy bytov pomerom ich plochy.',[14,70,14])
hdr(C,4,['Podlažie','Priestor','Plocha m²'])
for i,(fl,n,a) in enumerate(common,5): put(C,i,1,fl); put(C,i,2,n); put(C,i,3,a,IN,M2,Y)
cr=5+len(common); put(C,cr,2,'Spolu',B); put(C,cr,3,'=SUM(C5:C%d)'%(cr-1),B,M2)
CTOT="'Spoločné priestory'!$C$%d"%cr

# ---------------- Byty
Bt=sheet('Byty','Byty – plochy a predajné ceny','Plochy z 3D modelu (čisté užívateľské plochy podľa novej dispozície). Predajná plocha = byt + podiel na spoločných priestoroch + terasy × koeficient.',[8,9,13,12,12,14,14,16,16,9,9])
hdr(Bt,4,['Byt','Podlažie','Typ','Plocha bytu m²','Terasy a balkóny m²','Podiel na spol. priestoroch m²','Predajná plocha m²','Cena A s DPH (bez zariadenia)','Cena B s DPH (štandard)','Izby na spanie','Kúpeľne'])
r0=5
for i,u in enumerate(units):
    r=r0+i
    put(Bt,r,1,u['code']); put(Bt,r,2,FLOOR[u['floor']]); put(Bt,r,3,u['type'])
    put(Bt,r,4,round(u['area'],1),N,M2); put(Bt,r,5,u['terrace'],N,M2)
    put(Bt,r,6,'=D%d/$D$%d*%s*%s'%(r,r0+len(units),CTOT,PR['podiel']),LK,M2)
    put(Bt,r,7,'=D%d+F%d+E%d*%s'%(r,r,r,PR['kter']),N,M2)
    put(Bt,r,8,'=ROUND(G%d*%s,-2)'%(r,PR['cenaA']),N,EUR); put(Bt,r,9,'=ROUND(G%d*%s,-2)'%(r,PR['cenaB']),N,EUR)
    put(Bt,r,10,u['beds'],N,INT); put(Bt,r,11,u['baths'],N,INT)
rt=r0+len(units)
put(Bt,rt,1,'Spolu',B)
for c in range(4,12):
    L=COL(c); put(Bt,rt,c,'=SUM(%s%d:%s%d)'%(L,r0,L,rt-1),B,EUR if c in(8,9) else (INT if c>9 else M2))
put(Bt,rt+1,1,'Počet bytov',B); put(Bt,rt+1,4,'=COUNTA(A%d:A%d)'%(r0,rt-1),B,INT)
put(Bt,rt+3,1,'Byt a kancelária správcu (bývalá garáž, 2. NP) sú spoločné priestory domu; nad nimi sú byty N.01 a N.02. Pod garážou je spoločenská vínna pivnica.',I)
BY=lambda c:"Byty!$%s$%d"%(c,rt); NB="Byty!$D$%d"%(rt+1)

# ---------------- Stavba
Sv=sheet('Stavba','Prestavba budovy – rozpočet (bez DPH, aktuálne ceny bez zliav)','Množstvo × jednotková cena. Žlté = vstupy, zelené = odkazy na model a predpoklady.',[22,72,10,12,13,16])
hdr(Sv,4,['Skupina','Položka','Jedn.','Množstvo','Cena/jedn. €','Spolu € bez DPH'])
items=[
 ('Príprava a búranie','Zariadenie staveniska, oplotenie, dočasné prípojky','mes',16,4200),
 ('Príprava a búranie','Búranie priečok, podláh, podhľadov a starých rozvodov s odvozom','m² HPP','=%s'%PR['hpp'],32),
 ('Príprava a búranie','Prieskum a sanácia vlhkosti, plesní a škodlivých látok','súbor',1,25000),
 ('Príprava a búranie','Odstránenie plynovej nádrže a plynovej prípojky (nahradí ich batéria a tepelné čerpadlá)','súbor',1,9000),
 ('Hrubá stavba','Statické zásahy: nové a upravené otvory v nosných stenách s prekladmi','ks',18,5800),
 ('Hrubá stavba','Nadstavba 3. NP – nové obvodové steny, strop, strecha (terasy 1,8 m ostávajú)','m²','=%s'%PR['nadst3'],1950),
 ('Hrubá stavba','Nadstavba nad garážou – byty N.01 a N.02 (hrubá stavba, obálka, strecha)','m²','=%s'%PR['nadstG'],1950),
 ('Hrubá stavba','Nové priečky a medzibytové steny s akustikou (Rw ≥ 52 dB)','m²',1900,75),
 ('Hrubá stavba','Požiarne deliace konštrukcie, únikové cesty, požiarne dvere','m² HPP','=%s'%PR['hpp'],12),
 ('Hrubá stavba','Vstupné bezpečnostné bytové dvere EI 30, BT3','ks','=%s'%NB,1150),
 ('Hrubá stavba','Interiérové dvere so zárubňou a kovaním','ks',150,420),
 ('Obálka','Okná a balkónové dvere – 3-sklo, vonkajšie žalúzie','m²','=%s'%PR['okna'],560),
 ('Obálka','Zateplenie ETICS a nová fasáda','m²',1500,85),
 ('Obálka','Plochá strecha: hydroizolácia a tepelná izolácia (pod FV)','m²',1150,92),
 ('Obálka','Klampiarske konštrukcie, odvodnenie, atiky','súbor',1,26000),
 ('Obálka','Terasy 3. NP a pavlače: hydroizolácia, dlažba, zábradlia, deliace steny','m²','=%s'%PR['terasy'],230),
 ('Obálka','Balkóny 2. NP a terasy 1. NP – oprava, dlažba, zábradlia','m²',240,140),
 ('Zdravotechnika','Kúpeľne v bytoch (obklady, sprcha/vaňa, WC, umývadlo, batérie)','ks','=%s'%BY('K'),8500),
 ('Zdravotechnika','ZTI: rozvody vody, kanalizácia, stúpačky, vodomery bytov','m² HPP','=%s'%PR['hpp'],70),
 ('Vykurovanie a vetranie','Tepelné čerpadlá vzduch–voda (kaskáda 3 × 50 kW), zásobníky, merače tepla','súbor',1,150000),
 ('Vykurovanie a vetranie','Podlahové vykurovanie a rozvody','m²','=%s'%BY('D'),75),
 ('Vykurovanie a vetranie','Rekuperácia v bytoch','ks','=%s'%NB,4800),
 ('Elektro a slaboprúd','Silnoprúd, osvetlenie, rozvádzače, merania bytov','m² HPP','=%s'%PR['hpp'],85),
 ('Elektro a slaboprúd','Slaboprúd: videovrátnik, dáta, EPS, kamery','m² HPP','=%s'%PR['hpp'],30),
 ('Elektro a slaboprúd','Nová prípojka, rezervovaný príkon, bleskozvod','súbor',1,42000),
 ('Doprava','Osobný výťah, 4 stanice (1.–3. NP a technické podlažie)','ks',1,78000),
 ('Povrchy','Podlahy v bytoch (vinyl/drevo, dlažba v predsieni)','m²','=%s'%BY('D'),48),
 ('Povrchy','Maľby, štuky, sadrokartónové podhľady','m² HPP','=%s'%PR['hpp'],28),
 ('Spoločné priestory','Chodby, schodisko, haly, schránky, orientačný systém','m²',260,160),
 ('Spoločné priestory','Pivničné kobky: dvere, police, osvetlenie, vetranie','ks','=%s'%PR['nkobka'],950),
 ('Spoločné priestory','Byt a kancelária správcu, schodisko k N.01/N.02','súbor',1,38000),
 ('Spoločné priestory','Spoločenská vínna pivnica pod garážou','súbor',1,45000),
]
for i,(g,n,j,q,p) in enumerate(items,5):
    put(Sv,i,1,g); put(Sv,i,2,n,wrap=True); put(Sv,i,3,j)
    put(Sv,i,4,q,LK if isinstance(q,str) else IN,M2 if isinstance(q,str) else '#,##0',None if isinstance(q,str) else Y)
    put(Sv,i,5,p,IN,EUR,Y); put(Sv,i,6,'=D%d*E%d'%(i,i),N,EUR)
sr=5+len(items); put(Sv,sr,2,'Spolu (bez DPH)',B); put(Sv,sr,6,'=SUM(F5:F%d)'%(sr-1),B,EUR)
STAV="Stavba!$F$%d"%sr
groups=[]
for g,*_ in items:
    if g not in groups: groups.append(g)
put(Sv,sr+2,2,'Členenie podľa skupín',B)
for k,g in enumerate(groups):
    r=sr+3+k; put(Sv,r,2,g); put(Sv,r,6,'=SUMIF($A$5:$A$%d,B%d,$F$5:$F$%d)'%(sr-1,r,sr-1),N,EUR); put(Sv,r,7,'=F%d/$F$%d'%(r,sr),N,PCT)

# ---------------- Wellness, areál a energetika
Ar=sheet('Areál a energetika','Fit priestor, bazén, areál, fotovoltika a batéria (bez DPH)','Fit priestor: dve sauny, malá telocvičňa a posilňovňa (zadanie). Solár na všetkých strechách, tepelné čerpadlá, batéria v objekte bývalej plynovej nádrže.',[22,72,10,12,13,16])
hdr(Ar,4,['Skupina','Položka','Jedn.','Množstvo','Cena/jedn. €','Spolu € bez DPH'])
ai=[
 ('Fit priestor','Fínska sauna 6 osôb – kabína, kachle, ovládanie','ks',1,15000),
 ('Fit priestor','Druhá sauna – parná kabína 4 osoby','ks',1,18000),
 ('Fit priestor','Posilňovňa: kardio a silové stroje','súbor',1,38000),
 ('Fit priestor','Malá telocvičňa: športová podlaha, zrkadlá, rebriny, náradie','m²',28,280),
 ('Fit priestor','Vzduchotechnika s odvlhčením, šatne, sprchy, WC','súbor',1,48000),
 ('Vonkajší bazén','Vaňa 20 × 4 m, fólia, technológia, ohrev TČ','súbor',1,272000),
 ('Vonkajší bazén','Teleskopické zastrešenie a terasa','súbor',1,90000),
 ('Areál','Oprava ciest, cesta k žumpe, žumpa, parkovanie 22 + 8 miest','súbor',1,123800),
 ('Areál','Zrovnanie západného trávnika na úroveň dvora (odkopávka ≈ 650 m³, odvoz, úprava)','m³',650,22),
 ('Areál','Predzáhradky, sadové úpravy, oplotenie, osvetlenie, kamery, stojiská','súbor',1,104500),
 ('Areál','Nabíjačky elektromobilov (6 ks + príprava)','ks',6,1800),
 ('Energetika','Fotovoltika na všetkých strechách','kWp','=%s'%PR['fv'],950),
 ('Energetika','Batériové úložisko vrátane BMS, meniča a požiarnej ochrany','kWh','=%s'%PR['bat'],480),
 ('Energetika','Úprava objektu bývalej plynovej nádrže pre batériu (vetranie, požiarna odolnosť, rozvádzač)','súbor',1,18000),
 ('Energetika','Statický posudok striech, pripojenie do siete, revízie','súbor',1,15000),
]
for i,(g,n,j,q,p) in enumerate(ai,5):
    put(Ar,i,1,g); put(Ar,i,2,n,wrap=True); put(Ar,i,3,j)
    put(Ar,i,4,q,LK if isinstance(q,str) else IN,'#,##0',None if isinstance(q,str) else Y)
    put(Ar,i,5,p,IN,EUR,Y); put(Ar,i,6,'=D%d*E%d'%(i,i),N,EUR)
ar=5+len(ai); put(Ar,ar,2,'Spolu (bez DPH)',B); put(Ar,ar,6,'=SUM(F5:F%d)'%(ar-1),B,EUR)
AREAL="'Areál a energetika'!$F$%d"%ar

# ---------------- Vybavenie (len varianta B)
V=sheet('Vybavenie','Štandardné zariadenie bytov – len varianta B','Varianta A sa predáva bez vnútorného zariadenia (bez kuchynských liniek, spotrebičov a nábytku). Varianta B v štandarde (úroveň IKEA/Möbelix).',[60,12,14,16,70])
hdr(V,4,['Položka','Cena/ks €','Počet spolu','Spolu € bez DPH','Poznámka'])
vi=[('Kuchynská linka so spotrebičmi (rúra, varná doska, digestor, chladnička, umývačka)',5200,'=%s'%NB,'IKEA METOD 4 306–7 141 € + montáž.'),
 ('Jedálenský stôl a 4 stoličky',600,'=%s'%NB,'[E]'),('Pohovka',950,'=%s'%NB,'[E]'),
 ('Posteľ s matracom a roštom (na izbu na spanie)',750,'=%s'%BY('J'),'[E]'),('Šatníková skriňa (PAX) s vybavením',1100,'=%s'%BY('J'),'[E]'),
 ('Predsieňová zostava',450,'=%s'%NB,'[E]'),('TV stolík a police',350,'=%s'%NB,'[E]'),
 ('Svietidlá – sada na byt',380,'=%s'%NB,'[E]'),('Žalúzie a závesy – sada na byt',640,'=%s'%NB,'[E]'),
 ('Kúpeľňový nábytok',400,'=%s'%BY('K'),'[E]'),('Práčka so sušičkou',650,'=%s'%NB,'[E]')]
for i,(n,p,q,z) in enumerate(vi,5):
    put(V,i,1,n,wrap=True); put(V,i,2,p,IN,EUR,Y); put(V,i,3,q,LK,INT); put(V,i,4,'=B%d*C%d'%(i,i),N,EUR); put(V,i,5,z)
vr=5+len(vi); put(V,vr,1,'Doprava, montáž, upratanie (10 %)'); put(V,vr,4,'=0.1*SUM(D5:D%d)'%(vr-1),N,EUR)
put(V,vr+1,1,'Spolu (bez DPH)',B); put(V,vr+1,4,'=SUM(D5:D%d)'%vr,B,EUR)
VYB="Vybavenie!$D$%d"%(vr+1)

# ---------------- Súhrn
hdr(S,4,['Položka','A: bez vnútorného zariadenia','B: v štandarde (zariadený)','Poznámka'])
rows=[]
def row(label,fa,fb,fmt=EUR,bold=False,note=''):
    r=5+len(rows); rows.append(label)
    put(S,r,1,label,B if bold else N); put(S,r,2,fa.replace('#',str(r)) if fa else None,B if bold else N,fmt); put(S,r,3,fb.replace('#',str(r)) if fb else None,B if bold else N,fmt); put(S,r,4,note,I)
    return r
def sec(t):
    r=5+len(rows); rows.append(t); put(S,r,1,t,B);
    for c in range(1,5): S.cell(r,c).fill=G
    return r
sec('INVESTÍCIA')
r_k=row('Kúpa nehnuteľnosti','=%s'%PR['kupa'],'=%s'%PR['kupa'])
r_p=row('Právne služby a kataster','=B%d*%s'%(r_k,PR['pravne']),'=C%d*%s'%(r_k,PR['pravne']))
r_s=row('Prestavba budovy (hárok Stavba)','=%s'%STAV,'=%s'%STAV)
r_a=row('Fit priestor, bazén, areál, FV a batéria','=%s'%AREAL,'=%s'%AREAL)
r_pr=row('Projekt a inžiniering','=(B%d+B%d)*%s'%(r_s,r_a,PR['proj']),'=(C%d+C%d)*%s'%(r_s,r_a,PR['proj']))
r_d=row('Stavebný dozor a BOZP','=(B%d+B%d)*%s'%(r_s,r_a,PR['dozor']),'=(C%d+C%d)*%s'%(r_s,r_a,PR['dozor']))
r_r=row('Rezerva','=(B%d+B%d)*%s'%(r_s,r_a,PR['rez']),'=(C%d+C%d)*%s'%(r_s,r_a,PR['rez']))
r_po=row('Posudky, poplatky, kolaudácia','=%s'%PR['posudky'],'=%s'%PR['posudky'])
r_v=row('Vnútorné zariadenie bytov (kuchyne, nábytok)','=0','=%s'%VYB,note='Len varianta B.')
r_m=row('Marketing a predaj','=B@*%s'%PR['mkt'],'=C@*%s'%PR['mkt'])
r_i=row('Investícia bez financovania','=SUM(B%d:B%d)'%(r_k,r_m),'=SUM(C%d:C%d)'%(r_k,r_m),bold=True)
sec('FINANCOVANIE')
r_vl=row('Vlastné zdroje','=B%d*%s'%(r_i,PR['vlastne']),'=C%d*%s'%(r_i,PR['vlastne']))
r_z=row('Zálohy kupujúcich z predpredaja','=B$$*%s*%s'%(PR['presale'],PR['zaloha']),'=C$$*%s*%s'%(PR['presale'],PR['zaloha']))
r_u=row('Developerský úver (zvyšok)','=MAX(0,B%d-B%d-B%d)'%(r_i,r_vl,r_z),'=MAX(0,C%d-C%d-C%d)'%(r_i,r_vl,r_z))
r_ur=row('Úroky z úveru','=B%d*%s*%s/12*%s'%(r_u,PR['urok'],PR['mesiace'],PR['cerpanie']),'=C%d*%s*%s/12*%s'%(r_u,PR['urok'],PR['mesiace'],PR['cerpanie']))
r_bp=row('Poplatky banky','=B%d*%s'%(r_u,PR['poplatok']),'=C%d*%s'%(r_u,PR['poplatok']))
r_ic=row('Investícia celkom vrátane financovania','=B%d+B%d+B%d'%(r_i,r_ur,r_bp),'=C%d+C%d+C%d'%(r_i,r_ur,r_bp),bold=True)
sec('TRŽBY')
r_pl=row('Predajná plocha bytov vrátane podielu na spoločných priestoroch a terás (m²)','=%s'%BY('G'),'=%s'%BY('G'),M2)
r_ts=row('Predaj bytov s DPH','=%s'%BY('H'),'=%s'%BY('I'),note='Predajná plocha × cena €/m² (Predpoklady).')
r_tb=row('Predaj bytov bez DPH','=B%d/(1+%s)'%(r_ts,PR['dph']),'=C%d/(1+%s)'%(r_ts,PR['dph']))
r_g=row('Garáže bez DPH','=%s*%s'%(PR['garaz'],PR['ngaraz']),'=%s*%s'%(PR['garaz'],PR['ngaraz']))
r_kb=row('Pivničné kobky bez DPH','=%s*%s'%(PR['kobka'],PR['nkobka']),'=%s*%s'%(PR['kobka'],PR['nkobka']))
r_t=row('Tržby bez DPH spolu','=B%d+B%d+B%d'%(r_tb,r_g,r_kb),'=C%d+C%d+C%d'%(r_tb,r_g,r_kb),bold=True)
sec('VÝSLEDOK')
r_zi=row('Zisk pred daňou','=B%d-B%d'%(r_t,r_ic),'=C%d-C%d'%(r_t,r_ic),bold=True)
row('Marža zo tržieb','=IF(B%d=0,0,B%d/B%d)'%(r_t,r_zi,r_t),'=IF(C%d=0,0,C%d/C%d)'%(r_t,r_zi,r_t),PCT)
row('Návratnosť vlastných zdrojov (za celý projekt)','=IF(B%d=0,0,B%d/B%d)'%(r_vl,r_zi,r_vl),'=IF(C%d=0,0,C%d/C%d)'%(r_vl,r_zi,r_vl),PCT)
row('Bod zvratu – potrebná cena s DPH (€/m² predajnej plochy)','=((B%d-B%d)/(1-%s)-B%d-B%d)*(1+%s)/B%d'%(r_ic,r_m,PR['mkt'],r_g,r_kb,PR['dph'],r_pl),'=((C%d-C%d)/(1-%s)-C%d-C%d)*(1+%s)/C%d'%(r_ic,r_m,PR['mkt'],r_g,r_kb,PR['dph'],r_pl))
row('Cena s DPH pre cieľovú maržu (€/m² predajnej plochy)','=((B%d-B%d)/(1-%s-%s)-B%d-B%d)*(1+%s)/B%d'%(r_ic,r_m,PR['mkt'],PR['marza'],r_g,r_kb,PR['dph'],r_pl),'=((C%d-C%d)/(1-%s-%s)-C%d-C%d)*(1+%s)/C%d'%(r_ic,r_m,PR['mkt'],PR['marza'],r_g,r_kb,PR['dph'],r_pl))
row('Investícia na m² predajnej plochy','=B%d/B%d'%(r_ic,r_pl),'=C%d/C%d'%(r_ic,r_pl))
# dopln odkazy marketing -> tržby, zálohy -> predaj s DPH
for c in ('B','C'):
    S['%s%d'%(c,r_m)]='=%s%d*%s'%(c,r_t,PR['mkt'])
    S['%s%d'%(c,r_z)]='=%s%d*%s*%s'%(c,r_ts,PR['presale'],PR['zaloha'])
nr=5+len(rows)+1
notes=['Byty: %d, čistá plocha %.1f m² (bez terás). Spoločné priestory sa rozpočítavajú do predajnej plochy podľa zadania.'%(len(units),sum(u['area'] for u in units)),
 'Varianta A: byty dokončené (podlahy, kúpeľne, dvere, vykurovanie), bez kuchynských liniek, spotrebičov a nábytku. Varianta B: navyše štandardné zariadenie podľa hárku Vybavenie.',
 'Predajná cena bytu je s DPH 23 %; garáže 25 000 € a kobky 10 000 € bez DPH. Všetky ceny aktuálne, bez zliav.',
 'Energetika: tepelné čerpadlá vzduch–voda, fotovoltika na všetkých strechách (≈ 155 kWp), batériové úložisko ≈ 200 kWh v objekte bývalej plynovej nádrže.']
for k,t in enumerate(notes): put(S,nr+k,1,t,I)
for ws in wb:
    ws.sheet_view.showGridLines=False
wb.move_sheet('Súhrn',-(len(wb.sheetnames)-1))
wb.save(OUT); print('saved',OUT)
