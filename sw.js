const version='zeplinx-softplay-d059189ef7b5bb';
const list=["index.html","app.webmanifest","logo.svg","icon-192.png","icon-512.png","maskable.png","DMSans_400Regular.woff","DMSans_700Bold.woff","c0.svg","c1.svg","c2.svg","c3.svg","c4.svg","c5.svg"];
const root=new URL('./',self.location.href);
const files=new Set(list.map(asset=>new URL(asset,root).href));
const prefix='zeplinx-corap-'+root.pathname+'::';
const name=prefix+version;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  {
    const store=await caches.open(name);
    await Promise.all(list.map(async asset=>{
      const target=new URL(asset,root);
      const response=await fetch(asset==="index.html"?root:target,{cache:'reload',redirect:'error'});
      if(!response.ok)throw new Error('Missing '+asset);
      await store.put(target,response);
    }));
  }
  await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const id of await caches.keys())if(id.startsWith(prefix)&&id!==name)await caches.delete(id);
  await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==root.origin)return;
  if(url.pathname===root.pathname)url.pathname+='index.html';
  url.search='';
  if(!files.has(url.href))return;
  e.respondWith((async()=>{
    const store=await caches.open(name);
    if(e.request.mode==='navigate'){
      try{
        const latest=await fetch(e.request,{cache:'no-cache'});
        if(latest.status<500)return latest;
        return (await store.match(url))||latest;
      }catch{}
    }
    return (await store.match(url))||fetch(e.request);
  })());
});
