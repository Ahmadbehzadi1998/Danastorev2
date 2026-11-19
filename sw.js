const CACHE_NAME="dana-store-v3-2026-11-19";
const CORE=[
  "/",
  "/manifest.webmanifest",
  "/assets/dana-store-logo.png",
  "/assets/pure-black-poster.webp",
  "/assets/original-3in1-poster.webp",
  "/assets/strong-italiano-poster.webp",
  "/assets/no-added-sugar-poster.webp",
  "/assets/cappuccino-classic-poster.webp",
  "/assets/latte-poster.webp"
];

self.addEventListener("install",event=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache=>cache.addAll(CORE))
      .then(()=>self.skipWaiting())
  );
});

self.addEventListener("activate",event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(
        keys.filter(key=>key.startsWith("dana-store-")&&key!==CACHE_NAME)
          .map(key=>caches.delete(key))
      ))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener("fetch",event=>{
  const request=event.request;
  if(request.method!=="GET") return;

  const url=new URL(request.url);
  if(url.origin!==self.location.origin) return;

  // Never cache admin endpoints or API responses, including session state.
  if(url.pathname.startsWith("/api/")||url.pathname.startsWith("/admin")) return;

  if(request.mode==="navigate"){
    event.respondWith(
      fetch(request).then(response=>{
        if(response.ok){
          const copy=response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put("/",copy));
        }
        return response;
      }).catch(()=>caches.match("/"))
    );
    return;
  }

  // Cache static same-origin assets on demand; avoid pre-caching unused product files.
  if(url.pathname.startsWith("/assets/")||url.pathname==="/manifest.webmanifest"){
    event.respondWith(
      caches.match(request).then(cached=>{
        if(cached) return cached;
        return fetch(request).then(response=>{
          if(response.ok&&response.type==="basic"){
            const copy=response.clone();
            caches.open(CACHE_NAME).then(cache=>cache.put(request,copy));
          }
          return response;
        });
      })
    );
  }
});
