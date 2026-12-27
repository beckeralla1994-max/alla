// Держит приложение на планшете, чтобы оно открывалось без интернета.
// Записи склада здесь не хранятся и не затрагиваются.
var C='moy-sklad-files',F=['./','manifest.json','icon.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  var page=e.request.mode==='navigate',key=page?'./':e.request;
  var net=fetch(e.request,{cache:'no-cache'}).then(function(r){
    if(!r.ok)throw new Error('bad');
    var copy=r.clone();return caches.open(C).then(function(c){return c.put(key,copy)}).then(function(){return r});
  });
  e.waitUntil(net.catch(function(){}));
  // свежая версия, если интернет ответил за 3 секунды, иначе сохранённая
  var wait=new Promise(function(ok){setTimeout(ok,3000)});
  e.respondWith(Promise.race([net,wait]).catch(function(){}).then(function(r){return r||caches.match(key).then(function(m){return m||net})}));
});
