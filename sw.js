// Retira la versión instalada en la dirección antigua. No toca el progreso guardado.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const prefix='destello-'+self.registration.scope+'-'
 for(const key of await caches.keys())if(key.startsWith(prefix))await caches.delete(key)
 await self.clients.claim()
 const abiertas=await self.clients.matchAll({type:'window'})
 await self.registration.unregister()
 for(const c of abiertas)c.navigate(c.url).catch(()=>{})
})()))
