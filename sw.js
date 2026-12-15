const key='jf-'+self.registration.scope+'-25'
self.oninstall=e=>e.waitUntil(caches.open(key).then(async c=>{await c.addAll(['./','./index.html','./stile30.css','./home31.css','./home31.js','./piano18.js','./piano19.js','./studio20.js','./sync21.js','./strumenti23.js','./oggi28.js','./schede29.js','./equilibrio26.js','./manifest.webmanifest','./i.png','./s.png'].map(p=>new Request(p,{cache:'reload'})));await self.skipWaiting()}))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jf-'+self.registration.scope+'-')&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(async c=>await c.match(e.request)||fetch(e.request)))}
