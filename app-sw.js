const CACHE='liquid-move-v18-touch-inertia';
const FILES=['responsive.css?v=18','product-layout.mjs?v=18','carton-drag.mjs','app.js?v=18','site-polish.css','assets/liquid-logo.png','flow-gallery.js','flow-gallery.css','section-animations.js','site-animations.js','refinements.css','lifestyle-gallery.js','vote.css','vote.js','vote-models.js?v=18','assets/vote/mango.png','assets/vote/coco.png','assets/vote/mint.png','index.html','ui.js?v=18','startup.js?v=18','styles.css','reference.css','network.css','network.js','motion.js','motion.css','experience.js','experience.css','live-converter.js','live-converter.css','compact.css','i18n.js','translations.js','move-core.mjs','app.webmanifest','assets/app-icon-192.png','assets/app-icon-512.png','assets/fonts/Soledago.woff2','assets/fonts/Bounded-Medium.woff2'];
const base=new URL('./',self.location.href);
const paths=new Set(FILES.map(file=>new URL(file,base).pathname));
paths.add(base.pathname);
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(Promise.all([caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('liquid-move-')&&k!==CACHE).map(k=>caches.delete(k)))),self.clients.claim()]));});
// Network-first : page unique et fonctions de démo. Les GLB restent servis en ligne.
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==base.origin||!paths.has(url.pathname))return;event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)));}return response;}).catch(async()=>{const cached=await caches.match(event.request);if(cached)return cached;if(event.request.mode==='navigate'){const index=await caches.match(new URL('index.html',base).href);if(index)return index;}return new Response('Connexion indisponible. Ouvrez cette page en ligne une première fois.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});}));});




