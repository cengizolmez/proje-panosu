const C='pano-6',F=['./','index.html','jspdf.js','sci.txt','manifest.json','icon-180.png','icon-192.png','icon-512.png','r.ttf','m.ttf','b.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pano-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Önce ağ, olmazsa kayıtlı kopya: yeni sürüm hemen gelir, çevrimdışı da açılır.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))))});
