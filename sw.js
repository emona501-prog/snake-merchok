// Network first (always the newest version), saved copy when there is no internet.
const C='snake-v1',F=['./','index.html','remote.html','shemot.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('snake-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return; // Firebase and fonts go straight to the network
  const key=u.origin+u.pathname;
  e.respondWith((async()=>{
    const c=await caches.open(C);
    const net=fetch(key,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(key,r.clone());return r;});
    net.catch(()=>{});
    const slow=new Promise((_,no)=>setTimeout(()=>no(new Error('slow')),4000));
    try{return await Promise.race([net,slow]);}
    catch{return (await c.match(key))||net;}
  })());
});
