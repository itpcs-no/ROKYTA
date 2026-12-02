import openpyxl
from openpyxl.styles import Font,PatternFill,Alignment
F='Arial';H=Font(name=F,bold=True,color='FFFFFF');HF=PatternFill('solid',fgColor='386A8E');B=Font(name=F,bold=True);N=Font(name=F);IN=Font(name=F,color='0000FF');Y=PatternFill('solid',fgColor='FFF2B3')
EUR='#,##0 €;(#,##0 €);-';M='#,##0.0';PCT='0.0%'
wb=openpyxl.Workbook()
def sh(n,t,sub,w):
    ws=wb.create_sheet(n);ws['A1']=t;ws['A1'].font=Font(name=F,bold=True,size=14);ws['A2']=sub;ws['A2'].font=Font(name=F,italic=True,color='56655B')
    for i,x in enumerate(w):ws.column_dimensions[chr(65+i)].width=x
    return ws
def hd(ws,r,c):
    for i,x in enumerate(c,1):
        k=ws.cell(r,i,x);k.font=H;k.fill=HF;k.alignment=Alignment(wrap_text=True)
wb.remove(wb.active)
P=sh('Predpoklady','Predpoklady – Dom seniorov Rokyta','Žlté bunky s modrým písmom sú vstupy. Všetky ceny sú bez DPH, DPH sa pripočíta až v závere.',[60,16,80])
hd(P,4,['Predpoklad','Hodnota','Zdôvodnenie'])
pre=[('Kúpna cena budovy (€)',2100000,EUR,'Zadanie: cena objektu 2,1 mil. €.'),
('Hrubá podlahová plocha po prestavbe (m²)',3810,M,'Pôvodné krídlo 3 250 m² + 3. NP juh a konce + prístavba pri garáži.'),
('Počet lôžok',47,'0','30 izieb: 13 jednolôžkových a 17 dvojlôžkových.'),
('Počet izieb',30,'0','Pôdorys 2. a 3. NP.'),
('Sadzba DPH',0.23,PCT,'DPH sa pridáva len v závere (neziskový prevádzkovateľ nie je platiteľ, preto je to náklad).'),
('Projekt, inžiniering, dozor (% z prestavby a vonkajších úprav)',0.06,PCT,'Odhad.'),
('Rezerva (% z prestavby a vonkajších úprav)',0.05,PCT,'Odhad, odchýlka rozpočtu ±25 %.')]
for i,(a,v,nf,z) in enumerate(pre,5):
    P.cell(i,1,a).font=N;c=P.cell(i,2,v);c.font=IN;c.fill=Y;c.number_format=nf;P.cell(i,3,z).font=N
R=dict(kupa='Predpoklady!$B$5',hpp='Predpoklady!$B$6',loz='Predpoklady!$B$7',dph='Predpoklady!$B$9',proj='Predpoklady!$B$10',rez='Predpoklady!$B$11')
items=[('Prestavba a nadstavby','Príprava a búranie priečok, podláh a rozvodov','m² HPP',3810,32,'Nosné steny ostávajú, nič sa nebúra.'),
('Prestavba a nadstavby','3. NP zarovno s 2. NP po celej dĺžke, vrátane juhu (hrubá stavba)','m²',330,1950,'Nadstavba na pôvodných stenách.'),
('Prestavba a nadstavby','Nadstavba a prístavba pri bývalej garáži (administratíva, byt správcu, byt/priestor nad ňou)','m²',130,1950,'Zarovnané výškovo s 3. NP.'),
('Prestavba a nadstavby','Statika, nové otvory v nosných stenách, základy prístavby','súbor',1,85000,'Overí statik.'),
('Prestavba a nadstavby','Lôžkový výťah, schodiská a únikové cesty','ks',2,65000,'Lôžkový výťah pri vstupe.'),
('Prestavba a nadstavby','Požiarne deliace konštrukcie','m² HPP',3810,12,''),
('Obálka','Zateplenie ETICS a nová fasáda','m²',1500,75,''),
('Obálka','Okná a dvere, 3-sklo, žalúzie','m²',480,420,''),
('Obálka','Ploché strechy, hydroizolácia a izolácia (pod FV)','m²',1100,95,''),
('Technológie','Zdravotechnika, rozvody vody a kanalizácia','m² HPP',3810,85,''),
('Technológie','Vykurovanie: tepelné čerpadlá, podlahové vykurovanie','m² HPP',3810,110,''),
('Technológie','Vzduchotechnika s rekuperáciou','m² HPP',3810,70,''),
('Technológie','Silnoprúd, slaboprúd, sesterské volanie, EPS, kamery','m² HPP',3810,140,''),
('Povrchy a izby','Podlahy, maľby, podhľady','m² HPP',3810,95,''),
('Povrchy a izby','Kúpeľne izieb – bezbariérové (sprchový kút, WC, umývadlo)','ks',30,11500,'Jedna na izbu.'),
('Povrchy a izby','Bezbariérové úpravy, madlá, protišmykové podlahy','m² HPP',3810,18,'')]
ext=[('Vonkajšie úpravy','Cesta až po okraj pozemku k žumpe, parkovanie, spevnené plochy','súbor',1,215800,'Prístup fekálneho vozidla.'),
('Vonkajšie úpravy','Terasy, záhrady, altánok, oplotenie, osvetlenie','súbor',1,170000,''),
('Bazén a wellness','Vonkajší bazén 12,7 × 5,2 m, technológia, dlažba, ležadlá','súbor',1,380000,''),
('Bazén a wellness','Sauny, sprchy, zázemie wellness','súbor',1,137120,''),
('Fotovoltika','Fotovoltika na všetkých strechách vrátane nadstavby nad garážou','súbor',1,139758,'')]
eq=[('Vybavenie','Vybavenie izieb – postele, nábytok, ošetrovateľské prvky','lôžko',47,4680,'Prepojené na počet lôžok.'),
('Vybavenie','Jedáleň pre 47 miest (nábytok, riady)','miesto',47,1800,''),
('Vybavenie','Kuchyňa – regenerácia a výdaj jedál','súbor',1,140000,'Malá kuchyňa ≈ 40 m².'),
('Vybavenie','Kaplnka – miestnosť ticha','súbor',1,15000,'≈ 24 m².'),
('Vybavenie','Spoločenské priestory, kaviareň, ergoterapia','súbor',1,120000,''),
('Vybavenie','Rehabilitácia a ošetrovňa','súbor',1,110000,''),
('Vybavenie','Administratíva a byt správcu v bývalej garáži','súbor',1,40000,'')]
S=sh('Stavba','Detailný rozpočet – prestavba, vonkajšie úpravy, vybavenie','Množstvo × jednotková cena. Žlté bunky môžete prepísať.',[22,70,10,12,14,16,40])
hd(S,4,['Kategória','Položka','MJ','Množstvo','Jedn. cena bez DPH','Spolu bez DPH','Poznámka'])
r=5;rows={}
for grp,lst in (('stavba',items),('ext',ext),('eq',eq)):
    a=r
    for k,n,mj,q,u,z in lst:
        S.cell(r,1,k).font=N;S.cell(r,2,n).font=N;S.cell(r,3,mj).font=N
        c=S.cell(r,4,q);c.font=IN;c.fill=Y;c.number_format='#,##0.0' if mj.startswith('m²') else '#,##0'
        c=S.cell(r,5,u);c.font=IN;c.fill=Y;c.number_format=EUR
        if 'izieb' in n and 'Vybavenie' in k: S.cell(r,4).value='='+R['loz'];S.cell(r,4).font=N;S.cell(r,4).fill=PatternFill()
        S.cell(r,6,'=D%d*E%d'%(r,r)).number_format=EUR;S.cell(r,6).font=N;S.cell(r,7,z).font=N;r+=1
    rows[grp]=(a,r-1)
    S.cell(r,2,{'stavba':'Spolu prestavba a nadstavby','ext':'Spolu vonkajšie úpravy, bazén a FV','eq':'Spolu vybavenie'}[grp]).font=B
    S.cell(r,6,'=SUM(F%d:F%d)'%(a,r-1)).number_format=EUR;S.cell(r,6).font=B;rows[grp+'_t']=r;r+=2
Z=sh('Súhrn','Dom seniorov Rokyta – súhrn rozpočtu (bez DPH, DPH v závere)','Neziskový prevádzkovateľ. Kapacita 47 lôžok.',[64,20,60])
hd(Z,4,['Položka','Suma bez DPH (€)','Poznámka'])
t=rows
L=[('Kúpa budovy','='+R['kupa'],'Podľa zadania 2,1 mil. €'),
('Prestavba, nadstavby a prístavby','=Stavba!F%d'%t['stavba_t'],''),
('Vonkajšie úpravy, bazén, wellness, fotovoltika','=Stavba!F%d'%t['ext_t'],''),
('Projekt, inžiniering, dozor','=(B6+B7)*%s'%R['proj'],''),
('Rezerva','=(B6+B7)*%s'%R['rez'],''),
('Vybavenie','=Stavba!F%d'%t['eq_t'],''),
('Spolu bez DPH','=SUM(B5:B10)',''),
('DPH (okrem kúpy)','=(B11-B5)*%s'%R['dph'],'Pripočítané až v závere'),
('Investícia s DPH','=B11+B12',''),
('Počet lôžok','='+R['loz'],''),
('Investícia na lôžko bez DPH','=B11/B14',''),
('Investícia na lôžko s DPH','=B13/B14','')]
for i,(a,f,z) in enumerate(L,5):
    Z.cell(i,1,a).font=B if a.startswith(('Spolu','Investícia s')) else N;c=Z.cell(i,2,f);c.number_format='0' if a=='Počet lôžok' else EUR;c.font=N;Z.cell(i,3,z).font=N
wb.move_sheet('Súhrn',-2)
wb.save('/home/claude/rokyta/web/pages/dss/DomSeniorov_rozpocet.xlsx')
