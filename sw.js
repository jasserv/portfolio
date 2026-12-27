const prefix='av-'+self.registration.scope+'-',cacheName=prefix+'c78e8335fd3fd5';
const local=path=>new URL(path,self.registration.scope).href;
const shell=['index.html','manifest.webmanifest','av-180.png','av-192.png','av-512.png','social.png'].map(local);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(shell.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);u.hash='';u.search='';
 const key=u.href===local('./')?local('index.html'):u.href;
 if(!shell.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  if(key!==shell[0])return await cache.match(key)||fetch(event.request);
  try{
   const response=await fetch(event.request,{cache:'no-cache'});
   if(response.ok){await cache.put(key,response.clone());return response}
   if(response.status<500)return response;
   return await cache.match(key)||response
  }catch{return await cache.match(key)||Response.error()}
 })())
});
