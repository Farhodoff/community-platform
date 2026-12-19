const CACHE='aeu-v17';
const ASSETS=['/','/index.html','/styles.css','/p1.css','/p2.css','/p3.css','/p4.css','/p5.css','/p6.css','/p7.css','/p8.css','/p9.css','/data-repository.js','/security.js','/dialog-manager.js','/app.js','/backend-curriculum.js','/production-curriculum.js','/ml-curriculum.js','/llm-curriculum.js','/rag-curriculum.js','/quality-curriculum.js','/curriculum.js','/p1.js','/p2.js','/p3.js','/p4-core.js','/p4-roadmap.js','/p4-github-telegram.js','/p4-jobs.js','/p5.js','/p6.js','/cloud-api.js','/p7.js','/p9.js','/data/roadmap-import.json','/manifest.webmanifest','/icons/icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
async function clearPrivateCaches(){
  const keys=await caches.keys();
  await Promise.all(keys.filter(key=>key.startsWith('aeu-')&&key!==CACHE).map(key=>caches.delete(key)));
  const current=await caches.open(CACHE);
  const requests=await current.keys();
  await Promise.all(requests.filter(request=>new URL(request.url).pathname.startsWith('/api/')).map(request=>current.delete(request)));
}
self.addEventListener('activate',event=>event.waitUntil(clearPrivateCaches().then(()=>self.clients.claim())));
self.addEventListener('message',event=>{if(event.data?.type==='CLEAR_PRIVATE_DATA')event.waitUntil(clearPrivateCaches())});
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return;
  const url=new URL(event.request.url);
  if(url.origin!==self.location.origin||url.pathname.startsWith('/api/'))return;
  event.respondWith(fetch(event.request).then(response=>{
    if(response.ok&&ASSETS.includes(url.pathname))return caches.open(CACHE).then(cache=>cache.put(event.request,response.clone())).then(()=>response);
    return response;
  }).catch(()=>caches.match(event.request,{ignoreSearch:true}).then(response=>response||(event.request.mode==='navigate'?caches.match('/index.html'):Response.error()))));
});
