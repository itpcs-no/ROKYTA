import os, shutil, re, glob, sys
S=os.path.dirname(os.path.abspath(__file__)); GHP=sys.argv[2] if len(sys.argv)>2 else S+'/../dist'; PREV=S+'/pages'
mode=sys.argv[1]; d=S+'/out/'+mode
if os.path.exists(d): shutil.rmtree(d)
shutil.copytree(PREV, d)                       # úvod, dss, medirok (bez modelu MediRok), apartmany/rozpocet
a=d+'/apartmany'
os.remove(a+'/index.html')
skip={'.git','2','CNAME','.nojekyll','app.1795925264.js'}
for n in os.listdir(GHP):
    if n in skip: continue
    src=os.path.join(GHP,n); (shutil.copytree if os.path.isdir(src) else shutil.copy2)(src, os.path.join(a,n))
ix=open(GHP+'/index.html',encoding='utf-8').read()
ANCHOR='<div class="brand"><span class="mark">R</span><div><strong>ROKYTA</strong><span>Priestorová prehliadka</span></div></div>'
assert ix.count(ANCHOR)==1
menu=open(S+'/menu.html',encoding='utf-8').read(); css=open(S+'/menu_css.html',encoding='utf-8').read()
if mode=='deploy':
    menu=menu.replace('../index.html','../').replace('./index.html','./').replace('../dss/index.html','../dss/').replace('../medirok/index.html','../medirok/')
ix=ix.replace(ANCHOR,ANCHOR+menu,1).replace('</head>',css+'</head>',1)
open(a+'/index.html','w',encoding='utf-8').write(ix)
if mode=='preview':
    os.remove(a+'/assets/materials/photographic/kloofendal_overcast_puresky_2k.hdr')
    b=a+'/app.1795996021.js'; js=open(b,encoding='utf-8').read()
    for rel in ('assets/materials/photographic/rooitou_park_softsun_1k.hdr','assets/vehicles/grand-tourer.glb'):
        assert js.count(rel)==1, rel
        js=js.replace(rel,rel+'.wasm'); os.rename(a+'/'+rel,a+'/'+rel+'.wasm')
    open(b,'w',encoding='utf-8').write(js)
else:
    shutil.copy2(GHP+'/CNAME',d+'/CNAME'); shutil.copy2(GHP+'/.nojekyll',d+'/.nojekyll')
    # staré odkazy rokyta.eu/#snapshot=… → /apartmany/
    lp=open(d+'/index.html',encoding='utf-8').read()
    red='<script>if(location.hash.length>1)location.replace("apartmany/"+location.hash)</script>'
    lp=lp.replace('</head>',red+'</head>',1)
    for f in glob.glob(d+'/**/*.html',recursive=True):
        if f.endswith('model.html'): continue
        s=open(f,encoding='utf-8').read() if f!=d+'/index.html' else lp
        s=re.sub(r'href="((?:\.\./)?(?:apartmany|dss|medirok)/)index\.html',r'href="\1',s)
        s=re.sub(r'href="(\.\./)index\.html"',r'href="\1"',s)
        open(f,'w',encoding='utf-8').write(s)
print(mode,'ok')
