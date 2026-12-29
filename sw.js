// Hors connexion. Code : réseau d'abord, copie locale en secours. Gros fichiers : copie locale d'abord.
// Changer VERSION seulement si une image, le relief ou un fichier de lib/ change.
const VERSION='cordee-1';
const GROS=['terrain.js','sol-large.jpg','sol-pres.jpg','poster.jpg','lib/three.min.js','lib/archivo.woff2','icones/icone-192.png','icones/icone-512.png','icones/apple-touch-icon.png'];
const CODE=['./','style.css','niveaux.js','lecons.js','scene.js','jeu.js','manifest.json'];
self.addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll([...GROS,...CODE].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('cordee-')&&x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 const nom=u.href.slice(self.registration.scope.length).split(/[?#]/)[0];
 if(GROS.includes(nom)){e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));return}
 e.respondWith((async()=>{const c=await caches.open(VERSION),cle=e.request.mode==='navigate'?'./':e.request;
  const net=fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r.ok&&(e.request.mode!=='navigate'||nom===''||nom==='index.html'))await c.put(cle,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  const copie=await c.match(cle,{ignoreSearch:true});if(!copie)return net;
  return Promise.race([net.catch(()=>copie),new Promise(r=>setTimeout(()=>r(copie),4000))]);
 })());
});
