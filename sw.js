const CACHE="athlete-reset-cache-v34";
const SHELL=["./","./index.html","./styles.css?v=34","./app.js?v=34","./manifest.webmanifest","./icon.svg"];
self.addEventListener("install",event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await Promise.allSettled(SHELL.map(path=>cache.add(path)));
 await self.skipWaiting();
})()));
self.addEventListener("activate",event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(key=>key.startsWith("athlete-reset-cache-")&&key!==CACHE).map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener("fetch",event=>{
 if(event.request.method!=="GET"||new URL(event.request.url).origin!==self.location.origin)return;
 const url=new URL(event.request.url);
 const isCode=/\.(js|css|html)$/.test(url.pathname)||url.pathname.endsWith("/");
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  try{
   const response=await fetch(event.request,{cache:isCode?"no-store":"default"});
   if(response.ok)cache.put(event.request,response.clone());
   return response;
  }catch(error){
   return (await cache.match(event.request))||(await cache.match("./index.html"))||Response.error();
  }
 })());
});
