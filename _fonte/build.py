import base64,hashlib,re,pathlib,zipfile
from PIL import Image,ImageDraw
dep=pathlib.Path('/home/claude/deps/node_modules'); src=pathlib.Path('src'); out=pathlib.Path('dist')
def font(fam,file,w):
    b=base64.b64encode((dep/'@fontsource'/file.split('-')[0]/'files'/file).read_bytes()).decode()
    return f"@font-face{{font-family:{fam};font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{b}) format('woff2')}}"
css=''.join([font('Fraunces',f'fraunces-latin-{w}-normal.woff2',w) for w in (500,600)]+[font('Manrope',f'manrope-latin-{w}-normal.woff2',w) for w in (400,600,700)])+(src/'styles.css').read_text()
lib=(dep/'jspdf/dist/jspdf.umd.min.js').read_text().replace('//# sourceMappingURL=jspdf.umd.min.js.map','')
app='\n'.join((src/f).read_text() for f in ['store.js','content.js','app.js','viz.js','modules.js','synth.js','portrait.js','main.js'])
assert '</script' not in (lib+app).lower()
h=lambda s:"'sha256-"+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()+"'"
csp=f"default-src 'none'; script-src {h(lib)} {h(app)}; style-src 'unsafe-inline'; font-src data:; img-src 'self' data: blob:; connect-src 'none'; worker-src 'self'; manifest-src 'self'; form-action 'none'; base-uri 'none'"
html=f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#101522"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Minha vida">
<title>Minha vida também</title>
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<style>{css}</style></head><body>
<header id="top"><button class="link" id="back" data-act="back">← Voltar</button><div id="status" role="status" aria-live="polite"></div></header>
<main></main>
<nav aria-label="Principal"><button data-go="inicio"><b aria-hidden="true">✦</b>Universo</button><button data-go="descobrir"><b aria-hidden="true">◎</b>Descobrir</button><button data-go="retrato"><b aria-hidden="true">✧</b>Meu retrato</button><button data-go="dados"><b aria-hidden="true">⛨</b>Meus dados</button></nav>
<noscript>Para usar o aplicativo, ative o JavaScript.</noscript>
<script>{lib}</script><script>{app}</script></body></html>'''
(out/'index.html').write_text(html)
ver=hashlib.sha256(html.encode()).hexdigest()[:10]
(out/'sw.js').write_text(f"""/* uso sem internet; rede primeiro, para receber atualizações. Não toca nas respostas. */
const C='app-{ver}',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{{if(r.ok){{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}}return r}}).catch(()=>caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||caches.match('index.html'))))}});
""")
(out/'manifest.webmanifest').write_text('{"name":"Minha vida também","short_name":"Minha vida","lang":"pt-BR","start_url":"./","scope":"./","display":"standalone","background_color":"#101522","theme_color":"#101522","icons":[{"src":"icon-180.png","sizes":"180x180","type":"image/png"},{"src":"icon-512.png","sizes":"512x512","type":"image/png"}]}')
(out/'_headers').write_text("/*\n  Referrer-Policy: no-referrer\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Cache-Control: no-cache\n")
for n in (180,512):
    S=1024; im=Image.new('RGB',(S,S),'#101522'); d=ImageDraw.Draw(im)
    for r,c in ((400,'#34496b'),(300,'#62D9D2')): d.ellipse([512-r,512-r,512+r,512+r],outline=c,width=16)
    d.ellipse([322,322,702,702],fill='#2456DA')
    for x,y,c in ((512,112,'#5D91FF'),(858,712,'#F0B94C'),(166,712,'#F28C59')): d.ellipse([x-48,y-48,x+48,y+48],fill=c)
    im.resize((n,n),Image.LANCZOS).save(out/f'icon-{n}.png')
with zipfile.ZipFile('minha-vida-tambem.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in sorted(out.iterdir()): z.write(f,f.name)
print(len(html)//1024,'KB')
