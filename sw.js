const V='medrep-v6';
const CDN='https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js';
const SHELL=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png',CDN];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(V).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys()
    .then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim()));
});
self.addEventListener('message',e=>{ if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting(); });
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET')return;
  e.respondWith((async()=>{
    const cache=await caches.open(V);
    try{
      const net=await fetch(req,{cache:'no-store'});
      if(net&&(net.ok||net.type==='opaque'))cache.put(req,net.clone()).catch(()=>{});
      return net;
    }catch(err){
      const hit=await cache.match(req,{ignoreSearch:true});
      if(hit)return hit;
      if(req.mode==='navigate'){const idx=await cache.match('./index.html'); if(idx)return idx;}
      return new Response('offline',{status:503,headers:{'content-type':'text/plain; charset=utf-8'}});
    }
  })());
});
