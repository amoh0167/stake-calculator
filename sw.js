// Keeps a copy of the app on the device, so it opens with no internet.
const CACHE='stakes-1',FILES=['./','manifest.webmanifest','icon-180.png','icon-512.png','exceljs.min.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('stakes-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':e.request;
  // Open the saved copy at once, and refresh it in the background for next time.
  const fresh=fetch(e.request).then(async r=>{if(r.ok)await(await caches.open(CACHE)).put(key,r.clone());return r});
  e.respondWith(caches.match(key).then(hit=>hit||fresh));
  e.waitUntil(fresh.catch(()=>{}));
});
