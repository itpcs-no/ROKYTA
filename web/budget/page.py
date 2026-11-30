import openpyxl, html, re, datetime
X='/home/claude/budget/Rokyta_Apartmany_rozpocet.xlsx'
wb=openpyxl.load_workbook(X,data_only=True); wf=openpyxl.load_workbook(X)
def fmt(v,nf):
    if v is None: return ''
    if isinstance(v,(int,float)):
        if '%' in (nf or ''): return ('%.1f %%'%(v*100)).replace('.',',')
        if abs(v)<10 and v!=int(v): return ('%.2f'%v).replace('.',',')
        if 'M2' in str(nf) or nf=='#,##0.0': s='{:,.1f}'.format(v)
        else: s='{:,.0f}'.format(v)
        s=s.replace(',',' ').replace('.',',')
        if '€' in (nf or ''): s+=' €'
        return s.replace('-','−') if v<0 else s
    return html.escape(str(v))
def table(ws,start,cols=None,skip_empty=True):
    rows=[]; maxc=cols or ws.max_column
    for r in range(start,ws.max_row+1):
        vals=[(ws.cell(r,c).value,ws.cell(r,c).number_format) for c in range(1,maxc+1)]
        if skip_empty and all(v in (None,'') for v,_ in vals): continue
        rows.append(vals)
    if not rows: return ''
    h=''.join('<th>%s</th>'%fmt(v,f) for v,f in rows[0])
    b=''
    for vals in rows[1:]:
        tds=''.join('<td%s>%s</td>'%(' class="r"' if isinstance(v,(int,float)) else '',fmt(v,f)) for v,f in vals)
        b+='<tr>%s</tr>'%tds
    return '<div class="tw"><table><thead><tr>%s</tr></thead><tbody>%s</tbody></table></div>'%(h,b)
S=wb['Súhrn']; g=lambda r:S.cell(r,2).value
def mil(v): return ('%.2f'%(v/1e6)).replace('.',',').replace('-','−')+' mil. €'
def eur(v): return '{:,.0f} €'.format(v).replace(',',' ')
facts=[(mil(g(22)),'investícia celkom bez DPH vrátane kúpy 2,1 mil. € a financovania'),
       (mil(g(26)),'tržby bez DPH (26 bytov, 30 parkovacích miest, 30 kobiek)'),
       (mil(g(28)),'zisk pred daňou pri základnej cene 4 000 €/m²'),
       (eur(g(33)).replace(' €',' €/m²'),'priemerná predajná cena s DPH'),
       (eur(g(31)).replace(' €',' €/m²'),'bod zvratu – potrebná priemerná cena s DPH'),
       (eur(g(32)).replace(' €',' €/m²'),'cena pre maržu 12 %')]
kp=''.join('<div class="fact"><b>%s</b><span>%s</span></div>'%(a,b) for a,b in facts)
summary_rows=''
for r in range(3,35):
    a=S.cell(r,1).value; v=S.cell(r,2).value; d=S.cell(r,4).value
    if not a: continue
    if v is None: summary_rows+='<tr class="sub"><td colspan="3"><b>%s</b></td></tr>'%html.escape(a); continue
    f=S.cell(r,2).number_format
    summary_rows+='<tr><td>%s</td><td class="r">%s</td><td>%s</td></tr>'%(html.escape(a),fmt(v,f),html.escape(d or ''))
sens=''.join('<tr><td>%s</td><td class="r">%s</td><td>%s</td></tr>'%(html.escape(S.cell(r,1).value),fmt(S.cell(r,2).value,'€'),html.escape(S.cell(r,4).value or '')) for r in range(39,43))
fin=''.join('<li>%s</li>'%html.escape(S.cell(r,1).value) for r in range(45,51) if S.cell(r,1).value)
sheets=''
for name,open_ in [('Byty',True),('Stavba',False),('Bazén a wellness',False),('Areál a FV',False),('Vybavenie',False),('Dodávatelia',False),('Predpoklady',False)]:
    ws=wb[name]; sub=ws['A2'].value or ''
    sheets+='<details class="sheet"%s><summary>%s</summary><div class="in"><p class="muted">%s</p>%s</div></details>'%(' open' if open_ else '',html.escape(name),html.escape(sub),table(ws,4))
main=('<main class="wrap" style="display:grid;gap:22px;padding-bottom:10px">'
 '<div class="kpis">%s</div>'
 '<div class="note">Pri cene 4 000 €/m² by projekt skončil stratou. Pri kúpe za 2,1 mil. € a tomto rozsahu prác vychádza bod zvratu na %s s DPH, cena pre maržu 12 %% na %s. Novostavby v Pezinku sa v novembri 2026 ponúkajú za 4 139 – 4 480 €/m² (menšie 2-izbové byty). Projekt sa oplatí len pri prémiovej cene, nižšej kúpnej cene alebo menšom rozsahu (napr. bez nábytku a s lacnejším wellness). Značka [E] = odhad, ostatné ceny sú overené z verejných zdrojov (hárok Dodávatelia).</div>'
 '<section class="panel"><h3>Na stiahnutie</h3><ul class="dl"><li><a href="Rokyta_Apartmany_rozpocet.xlsx">Rokyta_Apartmany_rozpocet.xlsx</a> <span>· Excel so vzorcami, 9 hárkov, vstupy na žltom podklade</span></li></ul></section>'
 '<h2>Súhrn</h2><div class="tw"><table><thead><tr><th>Položka</th><th>Bez DPH</th><th>Poznámka</th></tr></thead><tbody>%s</tbody></table></div>'
 '<h2>Citlivosť zisku</h2><div class="tw"><table><thead><tr><th>Scenár</th><th>Zisk pred daňou</th><th>Popis</th></tr></thead><tbody>%s</tbody></table></div>'
 '<section class="panel"><h3>Navrhované financovanie</h3><ul>%s</ul></section>'
 '<h2>Všetky hárky</h2>%s</main>')%(kp,eur(g(31)).replace(' €',' €/m²'),eur(g(32)).replace(' €',' €/m²'),summary_rows,sens,fin,sheets)
p='apartmany/rozpocet.html'; s=open(p,encoding='utf-8').read()
i=s.find('<main'); j=s.find('</main>')+7
s=s[:i]+main+s[j:]
# odstrániť starý kalkulátor (skript)
k=s.find('<script>\n(function(){\n  var ids=')
if k>0:
    e=s.find('</script>',k)+9; s=s[:k]+s[e:]
s=re.sub(r'<meta name="description" content="[^"]*">','<meta name="description" content="Detailný rozpočet apartmánov Rokyta: investícia, predajné ceny, financovanie, dodávatelia.">',s)
open(p,'w',encoding='utf-8').write(s); print('ok',len(s))
