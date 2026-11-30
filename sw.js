// Хранит страницу в планшете, чтобы она открывалась без интернета.
// Когда интернет есть, берёт свежую версию с сайта и обновляет сохранённую.
const C='sint-v46b';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(
 caches.open(C).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:'reload'}).then(r=>{if(r&&r.ok)return c.put(u,r)}).catch(()=>null)))).then(()=>self.skipWaiting())
)});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function fetchTimed(req,ms){
 const ac=typeof AbortController!=='undefined'?new AbortController():null;
 const t=ac?setTimeout(()=>ac.abort(),ms):0;
 return fetch(req,ac?{signal:ac.signal}:undefined).finally(()=>{if(t)clearTimeout(t)});
}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  // сначала сеть с коротким таймаутом (чтобы не висеть на слабом Wi-Fi), без сети — сохранённое
  e.respondWith(fetchTimed(r,2500).then(res=>{if(res&&res.ok&&res.type==='basic'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})
   .catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('./index.html'))));
 }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
  // шрифты: сохранённые сразу, в фоне обновляем только успешные ответы
  e.respondWith(caches.open(C).then(c=>c.match(r).then(m=>{const f=fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}).catch(()=>m);return m||f})));
 }});
