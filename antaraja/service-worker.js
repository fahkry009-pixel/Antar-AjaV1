/* Service Worker AntarAja: aplikasi dasar tetap terbuka saat offline. Peta, pencarian alamat, rute, GPS, dan WhatsApp tetap butuh internet. */
const VERSION='antaraja-v1',CDN='antaraja-cdn-v1';
const CORE=['./','./index.html','./manifest.webmanifest','./css/style.css','./js/config.js','./js/pricing.js','./js/operational-hours.js','./js/maps.js','./js/booking.js','./js/app.js','./assets/images/logo.svg','./assets/icons/icon-192.png','./assets/icons/icon-512.png','./assets/icons/maskable-512.png'];
const LEAFLET=['https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  await (await caches.open(VERSION)).addAll(CORE);
  const c=await caches.open(CDN);
  await Promise.allSettled(LEAFLET.map(u=>c.add(new Request(u,{mode:'cors'}))));
  await self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys()) if(k!==VERSION&&k!==CDN) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){ // aset lokal: coba jaringan dulu (agar update cepat), cadangan dari cache
    e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));}return res;})
      .catch(async()=>(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await caches.match('./index.html'):Response.error())));
  }else if(u.hostname==='unpkg.com'){ // Leaflet (versi terkunci): cache dulu
    e.respondWith(caches.open(CDN).then(async c=>(await c.match(r))||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res;})));
  } // tile peta, Nominatim, OSRM: tidak di-cache, langsung ke jaringan
});
