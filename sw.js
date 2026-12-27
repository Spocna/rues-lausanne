/* Change ce numéro à chaque mise à jour des fichiers. */
const APP='rues-1',PHOTO='photo-1',MAX=1500;
const FILES=['./','index.html','rues.json','manifest.webmanifest','overpass-400.woff2','overpass-600.woff2','overpass-800.woff2','icone-180.png','icone-192.png','icone-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('rues-')&&n!==APP).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
let n=0;
async function photo(req){
  const c=await caches.open(PHOTO),hit=await c.match(req.url);if(hit)return hit;
  const r=await fetch(req);
  if(r.ok){try{await c.put(req.url,r.clone());if(++n%100===0){const k=await c.keys();await Promise.all(k.slice(0,Math.max(0,k.length-MAX)).map(q=>c.delete(q)))}}catch{}}
  return r;
}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.hostname==='wmts.geo.admin.ch'){e.respondWith(photo(e.request));return}
  if(u.origin===location.origin)e.respondWith(caches.open(APP).then(c=>c.match(e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)));
});
