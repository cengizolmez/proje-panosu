const C='pano-14',F=['./','index.html','en.html','manifest-en.json','jspdf.js','sci.txt','manifest.json','simge.svg','icon-180.png','icon-192.png','icon-512.png','r.ttf','m.ttf','b.ttf'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pano-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// Önce ağ, olmazsa kayıtlı kopya: yeni sürüm hemen gelir, çevrimdışı da açılır.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match(/en\.html$/.test(u.pathname)?'en.html':'index.html'):Response.error()))))});

// Günlük denetim: yeni atıf ve yayın sayısına bu cihaz bakar. Tarihler haftada bir eklenir.
const N={tr:{a:n=>n+' yeni atıf',y:n=>n+' yeni yayın',v:' ve ',tot:n=>'Toplam atıfınız '+n+'.',d:n=>'Bu hafta '+n+' tarihiniz var',g:n=>n+' tarih geçti',no:'Haftalık özetiniz hazır',up:'Atıf ve yayın listeniz güncellendi',b:'Bu hafta yaklaşan tarih yok. Projelerinizin durumunu güncelleyebilirsiniz.',x:'Yeni atıflarınıza ve tarihlerinize bakın.'},
 en:{a:n=>n+' new citation'+(n===1?'':'s'),y:n=>n+' new publication'+(n===1?'':'s'),v:' and ',tot:n=>'You now have '+n+' citations.',d:n=>n+' date'+(n===1?'':'s')+' this week',g:n=>n+' date'+(n===1?'':'s')+' overdue',no:'Your weekly summary',up:'Your citations and papers were updated',b:'No dates coming up this week. A good moment to update your projects.',x:'Check your new citations and dates.'}};
// push: iPhone bildirim göstermek zorunda. sync (Chrome): yenilik yoksa null döner, bildirim çıkmaz.
async function ozet(push){const c=await caches.open('veri'),r=await c.match('veri.json');if(!r)return push?{t:N.tr.no,b:N.tr.x,n:0}:null;const v=await r.json(),L=N[v.lang]||N.tr,T=[],B=[];let n=0;
 const f=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),t=new Date(),bu=f(t),pzt=t.getDay()===1;t.setDate(t.getDate()+6);const son=f(t);
 if(v.orcid)try{const q=await fetch('https://api.openalex.org/authors/orcid:'+v.orcid+'?select=works_count,cited_by_count',{signal:AbortSignal.timeout(12000)});if(!q.ok)throw 0;const o=await q.json();
  const a=v.c==null?0:o.cited_by_count-v.c,y=v.y==null?0:o.works_count-v.y;if(a>0)T.push(L.a(a));if(y>0)T.push(L.y(y));n=Math.max(a,0)+Math.max(y,0);if(a>0)B.push(L.tot(o.cited_by_count));v.c=o.cited_by_count;v.y=o.works_count}catch(e){}
 const eski=!v.hafta||(new Date(bu)-new Date(v.hafta))/864e5>=6;
 if(push?pzt:eski){const W=v.d.filter(x=>x.d>=bu&&x.d<=son),G=v.d.filter(x=>x.d<bu);
  if(W.length){(T.length?B:T).push(L.d(W.length)+(T.length?'.':''));B.push(W.slice(0,3).map(x=>x.t).join('; '))}else if(G.length)(T.length?B:T).push(L.g(G.length)+(T.length?'.':''));if(W.length||G.length)v.hafta=bu}
 await c.put('veri.json',new Response(JSON.stringify(v)));
 if(!T.length){if(!push)return null;return pzt?{t:L.no,b:L.b,n:0}:{t:L.up,b:v.c==null?L.x:L.tot(v.c),n:0}}
 return{t:T.join(L.v),b:B.join(' ')||L.x,n}}
const goster=d=>d&&Promise.all([self.registration.showNotification(d.t,{body:d.b,icon:'icon-192.png',badge:'icon-192.png',tag:'yenilik'}),d.n&&self.navigator.setAppBadge?.(d.n)?.catch(()=>{})]);
self.addEventListener('push',e=>e.waitUntil(ozet(true).catch(()=>({t:N.tr.no,b:N.tr.x,n:0})).then(goster)));
self.addEventListener('periodicsync',e=>{if(e.tag==='gunluk')e.waitUntil(ozet(false).then(goster).catch(()=>{}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(L=>{const c=L[0];if(c){c.postMessage('yenilik');return c.focus()}return clients.openWindow('./#yenilik')}))});
