import json,sys,html
sys.path.insert(0,'/home/claude')
from xl2json import export
CSS='''*{box-sizing:border-box}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#17201b;background:#f1f4ee}
.top{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:12px 16px;background:#fff;border-bottom:1px solid #d3dbd0;position:sticky;top:0;z-index:5}
.top a,.top button{padding:8px 12px;border-radius:9px;border:1px solid var(--c);background:#fff;color:var(--c);text-decoration:none;font:inherit;font-size:.88rem;cursor:pointer}.top a.p{background:var(--c);color:#fff}
.top b{margin-right:auto;font-size:1.02rem}.note{padding:10px 16px;background:#fff8d6;border-bottom:1px solid #eadf9a;font-size:.88rem}
.tabs{display:flex;gap:4px;flex-wrap:wrap;padding:12px 16px 0}.tabs button{padding:8px 12px;border:1px solid #d3dbd0;border-bottom:0;background:#e8eee5;border-radius:9px 9px 0 0;font:inherit;font-size:.88rem;cursor:pointer}.tabs button.on{background:#fff;font-weight:600}
.sheet{background:#fff;margin:0 16px 30px;border:1px solid #d3dbd0;padding:14px;overflow:auto}table{border-collapse:collapse;font-size:.86rem}td{padding:4px 8px;border-bottom:1px solid #edf0ea;vertical-align:top}
td.n{text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}td.b{font-weight:700}td.t{font-size:1.2rem;font-weight:700;border:0}td.s{font-style:italic;color:#56655b;border:0}
td.h{background:var(--c);color:#fff;font-weight:700}td.in{background:#fff2b3;color:#0000ff;cursor:text;outline:1px dashed #c9b84a;outline-offset:-2px}td.in:focus{background:#fffbe0;outline:2px solid var(--c)}td.chg{box-shadow:inset 0 0 0 2px #e08a2a}
@media(max-width:700px){td{padding:3px 5px;font-size:.8rem}}'''
JS='''(function(){var M=window.RKMODEL,E=new RKEngine(JSON.parse(JSON.stringify(M))),ORIG=JSON.parse(JSON.stringify(M));
function fmt(v,nf){if(v===null||v===undefined||v==='')return'';if(typeof v==='string')return v;if(typeof v!=='number')return String(v);nf=nf||'General';var s=nf.split(';')[0],neg=v<0,a=Math.abs(v),out;
 if(nf.indexOf('%')>=0){var d=(s.split('.')[1]||'').replace(/[^0#]/g,'').length;out=(a*100).toFixed(d).replace('.',',')+' %'}
 else{var m=s.match(/\\.([0#]+)/),d=m?m[1].length:(nf==='General'?(Number.isInteger(a)?0:2):0);if(nf==='General'&&!Number.isInteger(a))d=Math.abs(a)<10?2:1;
  if(a===0&&/;-/.test(nf)&&nf.split(';').length>=3)return'–';var x=a.toFixed(d),p=x.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,'\\u00a0');out=p.join(',');if(s.indexOf('€')>=0)out+=' €'}
 return(neg&&a!==0?'−':'')+out}
function upd(res){res.forEach(function(r){var el=document.querySelector('[data-s="'+CSS.escape(r[0])+'"][data-a="'+r[1]+'"]');if(el)el.textContent=fmt(r[2],E.model.sheets[r[0]].cells[r[1]].nf)})}
document.querySelectorAll('td.in').forEach(function(td){
 td.contentEditable='true';td.spellcheck=false;
 td.addEventListener('focus',function(){var r=document.createRange();r.selectNodeContents(td);var s=getSelection();s.removeAllRanges();s.addRange(r)});
 td.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();td.blur()}});
 td.addEventListener('blur',function(){var sn=td.dataset.s,a=td.dataset.a,c=E.model.sheets[sn].cells[a],t=td.textContent.replace(/[\\s\\u00a0€%]/g,'').replace('−','-').replace(',','.'),v=parseFloat(t);
  if(isNaN(v)){td.textContent=fmt(c.v,c.nf);return}
  if(c.nf.indexOf('%')>=0&&/%/.test(td.textContent)||(c.nf.indexOf('%')>=0&&Math.abs(c.v)<=1&&v>1))v=v/100;
  E.set(sn,a,v);td.textContent=fmt(v,c.nf);td.classList.toggle('chg',v!==ORIG.sheets[sn].cells[a].v);upd(E.recalc())})});
document.querySelectorAll('.tabs button').forEach(function(b){b.onclick=function(){document.querySelectorAll('.tabs button').forEach(function(x){x.classList.toggle('on',x===b)});document.querySelectorAll('.sheet').forEach(function(s){s.hidden=s.id!==b.dataset.t})}});
for(var sn in E.model.sheets)for(var a in E.model.sheets[sn].cells){var c=E.model.sheets[sn].cells[a];if(typeof c.v==='number'){var el=document.querySelector('[data-s="'+CSS.escape(sn)+'"][data-a="'+a+'"]');if(el)el.textContent=fmt(c.v,c.nf)}}
document.getElementById('reset').onclick=function(){location.reload()};
})();'''
def build(xlsx,out,title,color,links,xl_name):
    M=export(xlsx); tabs='';sheets=''
    for i,sn in enumerate(M['order']):
        sh=M['sheets'][sn]; cs=sh['cells']; rows={}
        for a,d in cs.items():
            import re
            col,row=re.match(r'([A-Z]+)(\d+)',a).groups(); rows.setdefault(int(row),{})[col]=(a,d)
        def cn(c):
            n=0
            for ch in c:n=n*26+ord(ch)-64
            return n
        h='<table>'
        for r in sorted(rows):
            h+='<tr>'
            cols=sorted(rows[r],key=cn)
            prev=0
            for c in cols:
                a,d=rows[r][c]
                gap=cn(c)-prev-1
                if gap>0:h+='<td colspan="%d" style="border:0"></td>'%gap if False else '<td></td>'*gap
                prev=cn(c)
                v=d.get('v'); cls=[]
                if r==1: cls.append('t')
                elif r==2: cls.append('s')
                if d.get('b'):cls.append('b')
                if d.get('fill') in ('2D5A42','386A8E','1D7771','2D5A42'):cls.append('h')
                if isinstance(v,(int,float)):cls.append('n')
                if d.get('in'):cls.append('in')
                txt=''
                if isinstance(v,(int,float)):
                    txt=''  # filled by JS fmt
                else: txt=html.escape(str(v)) if v is not None else ''
                h+='<td class="%s" data-s="%s" data-a="%s">%s</td>'%(' '.join(cls),html.escape(sn),a,txt)
            h+='</tr>'
        h+='</table>'
        tabs+='<button data-t="s%d"%s>%s</button>'%(i,' class="on"' if i==0 else '',html.escape(sn))
        sheets+='<div class="sheet" id="s%d"%s>%s</div>'%(i,'' if i==0 else ' hidden',h)
    nav=''.join('<a href="%s"%s>%s</a>'%(u,' class="p"' if p else '',t) for t,u,p in links)
    page=PAGE
    for k,v in (('@@TITLE',html.escape(title)),('@@COLOR',color),('@@CSS',CSS),('@@NAV',nav),('@@XL',xl_name),('@@TABS',tabs),('@@SHEETS',sheets),('@@MODEL',json.dumps(M,ensure_ascii=False)),('@@JS',JS)):
        page=page.replace(k,v)
    open(out,'w',encoding='utf-8').write(page)
    return M
PAGE='''<!doctype html><html lang="sk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>@@TITLE</title><style>:root{--c:@@COLOR}@@CSS</style></head><body>
<div class="top"><b>@@TITLE</b>@@NAV<a href="@@XL" download>Stiahnuť Excel</a><button id="reset" type="button">Obnoviť pôvodné hodnoty</button></div>
<div class="note">Žlté bunky s modrým písmom môžete prepísať, celý rozpočet sa hneď prepočíta. Zmeny sa nikam neukladajú – po zatvorení alebo obnovení stránky sa vrátia pôvodné hodnoty. Ceny sú bez DPH, DPH je až v závere.</div>
<div class="tabs">@@TABS</div>@@SHEETS
<script src="../budget-engine.js"></script><script>window.RKMODEL=@@MODEL;</script><script>@@JS</script></body></html>'''
