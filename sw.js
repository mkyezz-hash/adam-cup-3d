const key='adam-cup-3d-6.0.1',files=['./','index.html','team.js','arena.js','league.js','look.js','pro.js','motion.js','ai.js','keeper.js','play.js','adam.js','ball.js','match.js','intro.js','intro.mp4','intro.jpg','style.css','app.webmanifest','icon.png','three.min.js'];
self.oninstall=e=>e.waitUntil((async()=>{let cache=await caches.open(key);await cache.addAll(files.map(f=>new Request(f,{cache:'reload'})));await self.skipWaiting()})());
self.onactivate=e=>e.waitUntil((async()=>{
 let old=(await caches.keys()).filter(k=>k.startsWith('adam-cup-3d-')&&k!==key);
 await self.clients.claim();
 if(old.length)for(const page of await self.clients.matchAll({type:'window'}))if(page.url.startsWith(self.registration.scope))void page.navigate(page.url).catch(()=>{});
 await Promise.all(old.map(k=>caches.delete(k)))
})());
self.onfetch=e=>{if(e.request.method==='GET')e.respondWith(caches.open(key).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request)))};
self.onmessage=e=>{if(e.data==='verify'&&e.ports[0])e.waitUntil(caches.open(key).then(async c=>e.ports[0].postMessage((await Promise.all(files.map(f=>c.match(f)))).every(Boolean))))};

