// Offline copies in three caches. tools/build.mjs fills in the list and the content hashes.
const {v,pics,list}={"v":"87f5497e46","pics":"d1e2ceff04","list":["","en/","offline.html","en/offline.html","css/base.css","css/home.css","css/gallery-r4.css","css/tour.css","css/front.css","css/shop.css","css/learn.css","js/shell.js","js/words.js","js/home.js","js/gallery-r4.js","img/logo.webp","fonts/el-messiri-600.woff2","fonts/ibm-plex-sans-arabic-arabic-400-normal.woff2","fonts/ibm-plex-sans-arabic-arabic-500-normal.woff2","fonts/ibm-plex-sans-latin-400-normal.woff2","fonts/ibm-plex-sans-latin-500-normal.woff2"]};
const B=new URL('./',self.location).pathname,NS='zootic:'+B+':',SHELL=NS+'shell-'+v,PAGES=NS+'pages',PICS=NS+'pics-'+pics,MAX={[PAGES]:40,[PICS]:420};
const heavy=p=>/^(vendor|set|x|m|real\/v)\//.test(p),sparing=r=>!!self.navigator.connection?.saveData||r?.headers.get('save-data')==='on';
const still=p=>/\.(webp|avif|woff2)$/.test(p)||/^(vendor|x|m\/w)\//.test(p); // does not change under its name within a release
const home=p=>list.includes(p)?SHELL:still(p)?PICS:/(^|\/|\.html)$/.test(p)?PAGES:SHELL;
// stored without the query: a search is the same page; the numbers of the halls are the exception, their mark names their release
const key=(p,u)=>B+p+(/^x\/.*\.(json|bin|gz)$/.test(p)?new URL(u).search:'');
const keep=async(p,r,k=B+p)=>{try{const n=home(p),c=await caches.open(n);await c.put(k,r);if(MAX[n]){const k=await c.keys();await Promise.all(k.slice(0,Math.max(0,k.length-MAX[n])).map(x=>c.delete(x)))}}catch{}}; // a full disk is not an error for the visitor
const local=u=>{u=new URL(u);return u.origin===location.origin&&u.pathname.startsWith(B)?decodeURI(u.pathname.slice(B.length)):null};

let stalled=0;
// a host that says nothing for eight seconds is given up; one that has begun to answer is given all the time it needs
const ask=(q,o)=>{const a=new AbortController,t=setTimeout(()=>a.abort(),8000);return fetch(q,{...o,signal:a.signal}).finally(()=>clearTimeout(t))};
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(list.filter(p=>!(heavy(p)&&sparing())).map(p=>new Request(B+p,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
// pages opened before stay whole without a connection: what they need moves over from the last release, and is then brought up to date
self.addEventListener('activate',e=>e.waitUntil((async()=>{const old=(await caches.keys()).filter(x=>x.startsWith(NS)&&![SHELL,PAGES,PICS].includes(x)),to=await caches.open(SHELL),moved=[];
 for(const n of old){if(n.startsWith(NS+'shell-')){const c=await caches.open(n);for(const q of await c.keys())if(!await to.match(q)){await to.put(q,await c.match(q));moved.push(q.url)}}await caches.delete(n)}
 if(old.length&&!sparing())due=[...moved,...(await(await caches.open(PAGES)).keys()).map(q=>q.url)];await self.clients.claim()})()));
// not part of the activation: every request of the page would wait for the end of it
let due=[],busy=false;const refresh=async()=>{if(busy)return;busy=true;while(due.length){const u=due.shift(),p=local(u);if(p===null)continue;try{const r=await ask(u,{cache:'no-cache'});if(r.status===200)await keep(p,r);else if(r.status===404)await(await caches.open(home(p))).delete(u)}catch{}}busy=false};
self.addEventListener('message',e=>{if(Array.isArray(e.data?.have))e.waitUntil((async()=>{for(const u of new Set(e.data.have)){const p=local(u);if(p===null||heavy(p)&&sparing()||await caches.match(key(p,u)))continue;try{const r=await fetch(key(p,u),{cache:'no-cache'});if(r.status===200)await keep(p,r,key(p,u))}catch{}}})())});

self.addEventListener('fetch',e=>{const q=e.request,p=q.method==='GET'&&!q.headers.has('range')?local(q.url):null;if(p===null)return;if(due.length)e.waitUntil(refresh());
 const load=()=>{const n=(still(p)?fetch(q,{cache:'no-cache'}):ask(q,q.mode==='navigate'?{cache:'no-cache'}:{})).then(r=>{if(r.status===200&&!(heavy(p)&&sparing(q)))e.waitUntil(keep(p,r.clone(),key(p,q.url)));return r});e.waitUntil(n.catch(()=>{}));return n};
 const have=async()=>{for(const name of [SHELL,PAGES,PICS]){const c=await caches.open(name),r=await c.match(key(p,q.url));if(r)return r}return null},
  // a style or a script of another release is no stand-in for a slow line, only for a dead one
  same=async()=>{const r=await have(),v=new URL(q.url).searchParams.get('v');return r&&(!v||new URL(r.url||q.url).searchParams.get('v')===v)?r:null};
 e.respondWith(still(p)?have().then(c=>c||load()).catch(()=>Response.error())
  // pages, styles and scripts: the network, unless it has said nothing for three seconds and a copy is at hand; the files that follow are then not waited for as long
  :(async()=>{const n=load().catch(()=>null),r=await Promise.race([n,new Promise(d=>setTimeout(d,Date.now()-stalled<3e4?400:3000,0))]);
   if(r===0)stalled=Date.now();return r||await same()||await n||await have()||(q.mode==='navigate'?await caches.match(B+(p.startsWith('en/')?'en/':'')+'offline.html'):null)||Response.error()})())});
