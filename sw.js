/* 證明的三謀圖鑑：離線快取。頁面與圖鑑資料優先取得最新版，離線或網路過慢時改用快取；圖片與字型先用快取並在背景更新。 */
const V='sgmd-v1',CORE=['./','index.html','data/seed.json','data/img.json','img/logo.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!same&&!font)return;
  const fresh=same&&(r.mode==='navigate'||/\/(index\.html|data\/[^/]+\.json|manifest\.webmanifest)$/.test(u.pathname)||u.pathname.endsWith('/'));
  /* 優先取得最新版；網路緩慢超過 4 秒且已有快取時先顯示快取，最新版取得後仍會更新快取 */
  if(fresh){const key=r.mode==='navigate'?'index.html':r,hit=()=>caches.match(key,{ignoreSearch:true});
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(key,cp))}return res});
    e.respondWith(new Promise(ok=>{let done=false;const fin=x=>{if(x&&!done){done=true;ok(x)}};
      net.then(fin,()=>hit().then(h=>{if(h)fin(h);else if(!done){done=true;ok(Response.error())}}));
      setTimeout(()=>hit().then(fin),4000)}));return}
  /* 圖片與字型先用快取；同站圖片在背景重新取得，圖片更新後下次開啟即顯示新版 */
  const save=res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res};
  e.respondWith(caches.match(r).then(hit=>{if(hit){if(same)e.waitUntil(fetch(r).then(save).catch(()=>{}));return hit}return fetch(r).then(save)}))});
