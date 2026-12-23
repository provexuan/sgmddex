/* 證明的三謀圖鑑：離線快取。頁面與圖鑑資料優先取得最新版，離線時改用快取；圖片與字型快取後直接使用。 */
const V='sgmd-v1',CORE=['./','index.html','data/seed.json','data/img.json','img/logo.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!same&&!font)return;
  const fresh=same&&(r.mode==='navigate'||/\/(index\.html|data\/[^/]+\.json|manifest\.webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/'));
  if(fresh){e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r.mode==='navigate'?'index.html':r,cp))}return res}).catch(()=>caches.match(r.mode==='navigate'?'index.html':r,{ignoreSearch:true})));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res})))});
