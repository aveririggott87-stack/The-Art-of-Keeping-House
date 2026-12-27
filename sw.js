const CACHE='station-v1110';
const CORE=['./','./index.html','./style.css?v=11.1','./config.js','./app.js?v=11.1','./tasks.js?v=11.1','./engine.js?v=11.1','./seasons.js?v=11.1','./village.webp','./yule.webp','./yule-collectibles.webp','./wheel-of-year.webp','./village-collectibles.webp','./poster.webp','./Metamorphous-Regular.ttf','./Inter-Regular.ttf','./Inter-Bold.ttf','./Inter_18pt-Light.ttf','./icon.svg','./manifest.json','./woodland.mp4','./woodland-ambience.mp3','./winter-music.mp3'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('station-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||e.request.headers.has('range')||u.pathname.includes('/voice-cache/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request).then(r=>r||Response.error())));
});
