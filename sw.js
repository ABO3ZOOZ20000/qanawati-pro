const CACHE = 'qanawati-shell-v38';
const ROOT = new URL(self.registration.scope);
const SHELL = ['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(path => new Request(new URL(path, ROOT), {cache:'reload'})))));
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{for(const key of await caches.keys()){if(key.startsWith('qanawati-shell-')&&key!==CACHE)await caches.delete(key);}await self.clients.claim();})());
});
self.addEventListener('message', event => {if(event.data && event.data.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch', event => {
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==ROOT.origin)return;
  const rootPath=ROOT.pathname, index=new URL('index.html',ROOT);
  if(req.mode==='navigate'&&(url.pathname===rootPath||url.pathname===index.pathname)){
    event.respondWith(caches.open(CACHE).then(cache=>cache.match(index.href)).then(hit=>hit||fetch(req)));return;
  }
  if(url.search||!SHELL.some(path=>new URL(path,ROOT).href===url.href))return;
  event.respondWith(caches.open(CACHE).then(cache=>cache.match(req)).then(hit=>hit||fetch(req)));
});
