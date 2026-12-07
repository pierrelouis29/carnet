/* Hors ligne : l'appli est mise en cache à la première ouverture.
   Change VERSION à chaque mise à jour pour que le téléphone la recharge. */
var VERSION="carnet-v1";
var FILES=["./","index.html","style.css","app.js","manifest.webmanifest","icons/icon-180.png","icons/icon-192.png","icons/icon-512.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(VERSION).then(function(c){return c.addAll(FILES);}).then(function(){return self.skipWaiting();}));});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==VERSION;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener("fetch",function(e){
  if(e.request.method!=="GET")return;
  /* Réseau d'abord (pour recevoir les mises à jour), cache si pas de réseau */
  e.respondWith(fetch(e.request).then(function(r){var copy=r.clone();if(r.ok)caches.open(VERSION).then(function(c){c.put(e.request,copy);});return r;})
    .catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(m){return m||caches.match("index.html");});}));
});
