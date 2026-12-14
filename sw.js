const key='jf-'+self.registration.scope+'-2'
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(['./','./index.html','./manifest.webmanifest','./i.png','./s.png'])))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('jf-'+self.registration.scope+'-')&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>{if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(key).then(async c=>await c.match(e.request)||fetch(e.request)))}
