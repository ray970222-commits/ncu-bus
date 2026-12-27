// 有網路時抓最新的，沒網路或太慢時用手機裡存好的。改網站內容時不用動這個檔案。
const B=self.registration.scope,C='site:'+B;
const save=async(k,r)=>{if(r.status==200)await(await caches.open(C)).put(k,r.clone());return r};
const get=k=>caches.open(C).then(c=>c.match(k));
const net=k=>fetch(k,{cache:'no-cache'}).then(r=>save(k,r));
self.addEventListener('install',e=>e.waitUntil(Promise.all(['index.html','manifest.webmanifest','icon-180.png'].map(p=>net(B+p))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);if(e.request.method!='GET'||!u.href.startsWith(B))return;
  let k=u.origin+u.pathname;if(k==B)k+='index.html';
  e.respondWith((async()=>{
    const old=await get(k);
    if(!old)return net(k);
    // 音檔先用存好的，背景再檢查有沒有新的；其他檔案等最新的，最多等 4 秒
    const fresh=net(k);e.waitUntil(fresh.catch(()=>{}));
    if(k.startsWith(B+'a/'))return old;
    return Promise.race([fresh.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(r,4000,old))]);
  })());
});
