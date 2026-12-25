const CACHE='mcf-android-v128';
const PAGES=['index.html','financeiro-v71.html'];
const ASSETS=['./index.html','./financeiro-v71.html','./config.js','./manifest.webmanifest','./manifest-v72.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-192.png','./icon-maskable-512.png','./card-art/mercado-pago.webp','./card-art/bradesco.webp','./card-art/inter.webp','./card-art/nubank.webp','./card-art/santander.webp','./card-art/itau.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mcf-android-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const timeout=(p,ms)=>new Promise((res,rej)=>{const t=setTimeout(()=>rej(Error('timeout')),ms);p.then(v=>{clearTimeout(t);res(v)},err=>{clearTimeout(t);rej(err)})});
async function networkFirst(e,key){try{const r=await timeout(fetch(e.request,{cache:'no-store'}),4000);if(!r.ok)throw Error('offline');const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(key,copy)));return r}catch(err){const c=await caches.open(CACHE);return (await c.match(key))||Response.error()}}
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),scope=new URL(self.registration.scope);
  if(e.request.method!=='GET'||u.origin!==scope.origin||!u.pathname.startsWith(scope.pathname))return;
  const page=u.pathname.slice(scope.pathname.length);
  if(e.request.mode==='navigate'){if(!['',...PAGES].includes(page))return;e.respondWith(networkFirst(e,'./index.html'));return}
  if(page==='config.js'){e.respondWith(networkFirst(e,'./config.js'));return}
  e.respondWith(caches.open(CACHE).then(async c=>(await c.match(e.request))||fetch(e.request)));
});
