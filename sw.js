const V='bt-v3',AU='bt-audio',A=['./','index.html','logic.js','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=V&&x!=AU).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// app files: cache first. voice clips: cached the first time they are played, kept across updates
self.addEventListener('fetch',e=>{e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(x=>{
 if(x.ok&&e.request.url.includes('/audio/')){const c=x.clone();caches.open(AU).then(h=>h.put(e.request,c))}return x})))});
