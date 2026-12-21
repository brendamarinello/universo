import base64,hashlib,pathlib,zipfile
from PIL import Image,ImageDraw
src=pathlib.Path('src'); out=pathlib.Path('dist'); out.mkdir(exist_ok=True)
css=pathlib.Path('vendor/fonts.css').read_text()+(src/'styles.css').read_text()
lib=pathlib.Path('vendor/jspdf.js').read_text()
app='\n'.join((src/f).read_text() for f in ['store.js','content.js','app.js','viz.js','modules.js','synth.js','portrait.js','main.js'])
assert '</script' not in (lib+app).lower()
h=lambda s:"'sha256-"+base64.b64encode(hashlib.sha256(s.encode()).digest()).decode()+"'"
csp=f"default-src 'none'; script-src {h(lib)} {h(app)}; style-src 'unsafe-inline'; font-src data:; img-src 'self' data: blob:; connect-src 'none'; worker-src 'self'; manifest-src 'self'; form-action 'none'; base-uri 'none'"
I=lambda d:f'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">{d}</svg>'
NAV=[('inicio','Início',I('<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>')),
     ('explorar','Explorar',I('<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>')),
     ('retrato','Meu retrato',I('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 17l.7 1.6L21 19l-1.3.5L19 21l-.6-1.5L17 19l1.4-.4z"/>')),
     ('dados','Ajustes',I('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'))]
nav=''.join(f'<button data-go="{r}">{ic}<span>{t}</span></button>' for r,t,ic in NAV)
html=f'''<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#101522"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="Minha vida">
<title>Minha vida também</title>
<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icon-180.png"><link rel="icon" href="icon-180.png">
<style>{css}</style></head><body>
<header id="top"><button class="back" id="back" data-act="back" aria-label="Voltar">{I('<path d="M15 18l-6-6 6-6"/>')}<span>Voltar</span></button><p id="where"></p><div id="status" role="status" aria-live="polite"></div></header>
<main></main>
<nav aria-label="Principal">{nav}</nav>
<noscript>Para usar o aplicativo, ative o JavaScript.</noscript>
<script>{lib}</script><script>{app}</script></body></html>'''
(out/'index.html').write_text(html)
ver=hashlib.sha256(html.encode()).hexdigest()[:10]
(out/'sw.js').write_text(f"""/* uso sem internet; rede primeiro, para receber atualizações. Não toca nas respostas. */
const C='app-{ver}',F=['./','index.html','manifest.webmanifest','icon-180.png','icon-512.png'];
self.addEventListener('install',e=>{{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting()))}});
self.addEventListener('activate',e=>{{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))}});
self.addEventListener('fetch',e=>{{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(u.href,{{cache:'no-cache',credentials:'same-origin'}}).then(r=>{{if(r.ok){{const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}}return r}}).catch(()=>caches.match(e.request,{{ignoreSearch:true}}).then(r=>r||caches.match('index.html'))))}});
""")
print(len(html)//1024,'KB')
