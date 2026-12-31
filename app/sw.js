'use strict';
const scope = self.registration.scope;
const prefix = 'rw-pwa:' + scope + ':';
const version = prefix + 'v6.1';
const url = name => new URL(name,scope).href;
const files = new Map([
  ['index.html','text/html'], ['manifest.webmanifest','application/manifest+json'],
  ...[180,192,512].map(size=>['icon-'+size+'.png','image/png'])
].map(([path,type])=>[url(path),type]));
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const entries = await Promise.all([...files].map(async ([path,mime])=>{
    const response=await fetch(path,{cache:'reload',credentials:'same-origin',redirect:'follow'});
    const type=(response.headers.get('content-type')||'').split(';')[0].trim();
    const canonical=path===url('index.html') && response.url===scope;
    if(!response.ok || (response.redirected && !canonical) ||
       (type!==mime && !(mime==='application/manifest+json' && type==='application/json')))
      throw Error('Unable to store '+path);
    if(mime==='text/html' && !(await response.clone().text()).includes('name="ratewise-app"'))
      throw Error('Unexpected document');
    return [path,response];
  }));
  const cache=await caches.open(version);
  await Promise.all(entries.map(([path,response])=>cache.put(path,response)));
})()));
// A new release takes over after the old windows close, preserving active estimates.
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const key of await caches.keys()){
    if(key.startsWith(prefix)&&key!==version)await caches.delete(key);
  }
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET')return;
  const key=new URL(request.url);
  key.search='';key.hash='';
  const path=key.href===scope?url('index.html'):key.href;
  if(!files.has(path))return;
  event.respondWith((async()=>{
    const cache=await caches.open(version);
    return (await cache.match(path)) || fetch(request);
  })());
});
